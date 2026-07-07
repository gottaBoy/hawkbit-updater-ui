import { useEffect, useRef, useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { WebSocketClient } from '@/api/websocket/client';
import { WEB_SOCKET_TOPICS } from '@/api/websocket/topics';
import type {
    WebSocketConnectionState,
    WebSocketMessage,
    ActionEventPayload,
    TargetEventPayload,
    RolloutEventPayload,
} from '@/api/websocket/types';
import { useAuthStore } from '@/stores/useAuthStore';

const WS_ENDPOINT = '/ws/stomp';
const POLL_INTERVAL = 8000;

function dispatchWsEvent(message: WebSocketMessage) {
    window.dispatchEvent(new CustomEvent('websocket-message', { detail: message }));
}

export const useWebSocket = () => {
    const queryClient = useQueryClient();
    const clientRef = useRef<WebSocketClient | null>(null);
    const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const snapshotRef = useRef<{ actionIds: Set<number>; targetIds: Set<string>; rolloutIds: Set<number> }>({
        actionIds: new Set(),
        targetIds: new Set(),
        rolloutIds: new Set(),
    });
    const [connectionState, setConnectionState] = useState<WebSocketConnectionState>('DISCONNECTED');
    const { isAuthenticated } = useAuthStore();

    const handleActionEvent = useCallback((message: WebSocketMessage) => {
        const { eventType, payload } = message;
        const actionPayload = payload as ActionEventPayload;
        console.log('[WebSocket] Action event:', eventType, actionPayload);
        dispatchWsEvent(message);

        switch (eventType) {
            case 'CREATED':
            case 'UPDATE':
                queryClient.invalidateQueries({ queryKey: ['actions'] });
                if (actionPayload.targetId) {
                    queryClient.invalidateQueries({ queryKey: ['target', actionPayload.targetId, 'actions'] });
                }
                break;
        }
    }, [queryClient]);

    const handleTargetEvent = useCallback((message: WebSocketMessage) => {
        const { eventType, payload } = message;
        const targetPayload = payload as TargetEventPayload;
        console.log('[WebSocket] Target event:', eventType, targetPayload);
        dispatchWsEvent(message);

        switch (eventType) {
            case 'CREATED':
            case 'UPDATE':
                queryClient.invalidateQueries({ queryKey: ['targets'] });
                queryClient.invalidateQueries({ queryKey: ['target', targetPayload.controllerId] });
                break;
            case 'POLL':
                queryClient.setQueryData(['target', targetPayload.controllerId, 'lastSeen'], Date.now());
                break;
        }
    }, [queryClient]);

    const handleRolloutEvent = useCallback((message: WebSocketMessage) => {
        const { eventType, payload } = message;
        const rolloutPayload = payload as RolloutEventPayload;
        console.log('[WebSocket] Rollout event:', eventType, rolloutPayload);
        dispatchWsEvent(message);

        switch (eventType) {
            case 'UPDATE':
            case 'STOPPED':
                queryClient.invalidateQueries({ queryKey: ['rollouts'] });
                queryClient.invalidateQueries({ queryKey: ['rollout', rolloutPayload.id] });
                queryClient.invalidateQueries({ queryKey: ['actions'] });
                break;
        }
    }, [queryClient]);

    const handleRepositoryEvent = useCallback((message: WebSocketMessage) => {
        const { entityClass } = message;
        console.log('[WebSocket] Repository event:', message.eventType, entityClass);

        switch (entityClass) {
            case 'DistributionSet':
                queryClient.invalidateQueries({ queryKey: ['distributionSets'] });
                break;
            case 'SoftwareModule':
                queryClient.invalidateQueries({ queryKey: ['softwareModules'] });
                break;
        }
    }, [queryClient]);

    const handleSystemEvent = useCallback((_message: WebSocketMessage) => {
        queryClient.invalidateQueries({ queryKey: ['systemConfig'] });
    }, [queryClient]);

    // Polling fallback: compare snapshots and emit synthetic events
    const startPolling = useCallback(() => {
        const baseURL = import.meta.env.VITE_API_BASE_URL || '';

        const poll = async () => {
            try {
                const headers: Record<string, string> = { Accept: 'application/json' };
                const authStore = useAuthStore.getState();
                if (authStore.token) {
                    headers.Authorization = `Basic ${authStore.token}`;
                }

                const [actionsRes, targetsRes, rolloutsRes] = await Promise.allSettled([
                    fetch(`${baseURL}/rest/v1/actions?limit=50&sort=id:DESC`, { headers }),
                    fetch(`${baseURL}/rest/v1/targets?limit=50&sort=lastModifiedAt:DESC`, { headers }),
                    fetch(`${baseURL}/rest/v1/rollouts?limit=20&sort=id:DESC`, { headers }),
                ]);

                const prev = snapshotRef.current;

                // Actions diff
                if (actionsRes.status === 'fulfilled' && actionsRes.value.ok) {
                    const data = await actionsRes.value.json();
                    const actions: { id: number; status: string }[] = data.content || [];
                    const newIds = new Set(actions.map(a => a.id));

                    if (prev.actionIds.size > 0) {
                        for (const a of actions) {
                            if (!prev.actionIds.has(a.id)) {
                                handleActionEvent({
                                    eventType: 'CREATED',
                                    entityType: 'ACTION',
                                    payload: { id: a.id, status: a.status },
                                    timestamp: Date.now(),
                                });
                            }
                        }
                        // Invalidate queries when set differs (captures status changes)
                        if (newIds.size !== prev.actionIds.size || [...newIds].some(id => !prev.actionIds.has(id))) {
                            queryClient.invalidateQueries({ queryKey: ['actions'] });
                        }
                    }
                    prev.actionIds = newIds;
                }

                // Targets diff
                if (targetsRes.status === 'fulfilled' && targetsRes.value.ok) {
                    const data = await targetsRes.value.json();
                    const targets: { controllerId: string; updateStatus?: string }[] = data.content || [];
                    const newIds = new Set(targets.map(t => t.controllerId));

                    if (prev.targetIds.size > 0) {
                        for (const t of targets) {
                            if (!prev.targetIds.has(t.controllerId)) {
                                handleTargetEvent({
                                    eventType: 'CREATED',
                                    entityType: 'TARGET',
                                    payload: { controllerId: t.controllerId, status: t.updateStatus },
                                    timestamp: Date.now(),
                                });
                            }
                        }
                        if (newIds.size !== prev.targetIds.size || [...newIds].some(id => !prev.targetIds.has(id))) {
                            queryClient.invalidateQueries({ queryKey: ['targets'] });
                        }
                    }
                    prev.targetIds = newIds;
                }

                // Rollouts diff
                if (rolloutsRes.status === 'fulfilled' && rolloutsRes.value.ok) {
                    const data = await rolloutsRes.value.json();
                    const rollouts: { id: number; status?: string }[] = data.content || [];
                    const newIds = new Set(rollouts.map(r => r.id));

                    if (prev.rolloutIds.size > 0) {
                        for (const r of rollouts) {
                            if (!prev.rolloutIds.has(r.id)) {
                                handleRolloutEvent({
                                    eventType: 'UPDATE',
                                    entityType: 'ROLLOUT',
                                    payload: { id: r.id, status: r.status },
                                    timestamp: Date.now(),
                                });
                            }
                        }
                        if (newIds.size !== prev.rolloutIds.size || [...newIds].some(id => !prev.rolloutIds.has(id))) {
                            queryClient.invalidateQueries({ queryKey: ['rollouts'] });
                        }
                    }
                    prev.rolloutIds = newIds;
                }
            } catch (err) {
                console.warn('[Polling] Poll cycle error:', err);
            }
        };

        // Initial snapshot (no diff on first run)
        poll();
        pollTimerRef.current = setInterval(poll, POLL_INTERVAL);
    }, [queryClient, handleActionEvent, handleTargetEvent, handleRolloutEvent]);

    const stopPolling = useCallback(() => {
        if (pollTimerRef.current) {
            clearInterval(pollTimerRef.current);
            pollTimerRef.current = null;
        }
        snapshotRef.current = { actionIds: new Set(), targetIds: new Set(), rolloutIds: new Set() };
    }, []);

    useEffect(() => {
        if (!isAuthenticated) {
            if (clientRef.current) {
                clientRef.current.disconnect();
                clientRef.current = null;
            }
            stopPolling();
            return;
        }

        const baseURL = import.meta.env.VITE_API_BASE_URL || '';

        // Try STOMP first, fall back to polling
        const wsUrl = `${baseURL}${WS_ENDPOINT}`;

        const client = new WebSocketClient({
            endpoint: wsUrl,
            reconnectDelay: 0, // disable auto-reconnect, we handle fallback
            heartbeatIncoming: 20000,
            heartbeatOutgoing: 20000,
            debug: false,
        });

        let stompFailed = false;
        let cleanedUp = false;

        const unsubState = client.onConnectionStateChange((state) => {
            if (cleanedUp) return;

            if (state === 'ERROR' || state === 'DISCONNECTED') {
                if (!stompFailed) {
                    stompFailed = true;
                    console.info('[WebSocket] STOMP unavailable, falling back to polling (every %dms)', POLL_INTERVAL);
                    client.disconnect();
                    clientRef.current = null;
                    setConnectionState('CONNECTED'); // polling is "connected"
                    startPolling();
                }
            } else {
                setConnectionState(state);
            }
        });

        clientRef.current = client;

        // Give STOMP 3s to connect; if it fails the state handler above kicks in
        client.connect();

        const stompTimeout = setTimeout(() => {
            if (!stompFailed && !client.getConnectionState().startsWith('CONNECT')) {
                // Force fallback
                stompFailed = true;
                console.info('[WebSocket] STOMP connect timeout, falling back to polling');
                client.disconnect();
                clientRef.current = null;
                setConnectionState('CONNECTED');
                startPolling();
            }
        }, 3000);

        // Subscribe in case STOMP works
        client.subscribe(WEB_SOCKET_TOPICS.ACTIONS, handleActionEvent);
        client.subscribe(WEB_SOCKET_TOPICS.TARGETS, handleTargetEvent);
        client.subscribe(WEB_SOCKET_TOPICS.ROLLOUTS, handleRolloutEvent);
        client.subscribe(WEB_SOCKET_TOPICS.REPOSITORY, handleRepositoryEvent);
        client.subscribe(WEB_SOCKET_TOPICS.SYSTEM, handleSystemEvent);

        return () => {
            cleanedUp = true;
            clearTimeout(stompTimeout);
            unsubState();
            if (clientRef.current) {
                clientRef.current.disconnect();
                clientRef.current = null;
            }
            stopPolling();
        };
    }, [isAuthenticated, handleActionEvent, handleTargetEvent, handleRolloutEvent, handleRepositoryEvent, handleSystemEvent, startPolling, stopPolling]);

    return {
        connectionState,
        isConnected: connectionState === 'CONNECTED',
        client: clientRef.current,
    };
};
