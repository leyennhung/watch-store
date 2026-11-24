'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { chatService } from '@/features/chat/services/chat.service';
import { wsService } from '@/features/chat/services/websocket.service';
import type {
  ChatMessageResponse,
  ConversationResponse,
  PresenceEvent,
} from '@/features/chat/types/chat.type';
import { getAuthUser } from '@/lib/auth/user-storage';

export function useStaffChat() {
  const [waitingList, setWaitingList] = useState<ConversationResponse[]>([]);
  const [assignedList, setAssignedList] = useState<ConversationResponse[]>([]);
  const [allList, setAllList] = useState<ConversationResponse[]>([]);
  const [activeConv, setActiveConv] = useState<ConversationResponse | null>(null);
  const [messages, setMessages] = useState<ChatMessageResponse[]>([]);

  const [loading, setLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Lưu trạng thái online của các user: userId -> boolean
  const [onlineUsers, setOnlineUsers] = useState<Record<string, boolean>>({});

  const currentUser = getAuthUser();
  const isAdmin = currentUser?.roles.includes('ADMIN');

  // 1. Theo dõi kết nối WebSocket
  useEffect(() => {
    if (!currentUser) return;
    const unsub = wsService.onStatusChange((c) => setConnected(c));
    wsService.connect();
    return unsub;
  }, [currentUser]);

  // 2. Tải danh sách hội thoại ban đầu
  const loadConversations = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const waiting = await chatService.getWaitingConversations();
      setWaitingList(waiting);

      const assigned = await chatService.getStaffAssignedConversations();
      setAssignedList(assigned);

      if (isAdmin) {
        const all = await chatService.getAllConversations();
        setAllList(all);
      }
    } catch (err: any) {
      console.error('Lỗi tải danh sách hội thoại:', err);
      setError(err?.message || 'Không thể tải danh sách hội thoại');
    } finally {
      setLoading(false);
    }
  }, [currentUser, isAdmin]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // 3. Subscribe kênh /topic/chat/waiting và /topic/chat/presence
  useEffect(() => {
    if (!currentUser) return;

    // Kênh hội thoại chờ
    const unsubWaiting = wsService.subscribe('/topic/chat/waiting', (updatedConv: ConversationResponse) => {
      if (!updatedConv || !updatedConv.id) return;

      if (updatedConv.status === 'WAITING') {
        // Thêm hoặc cập nhật trong danh sách chờ
        setWaitingList((prev) => {
          const index = prev.findIndex((c) => c.id === updatedConv.id);
          if (index > -1) {
            const next = [...prev];
            next[index] = updatedConv;
            return next;
          }
          return [updatedConv, ...prev];
        });
      } else {
        // Nếu đã được tiếp nhận hoặc đóng -> Xóa khỏi danh sách chờ
        setWaitingList((prev) => prev.filter((c) => c.id !== updatedConv.id));
      }

      // Cập nhật danh sách tổng nếu là Admin
      if (isAdmin) {
        setAllList((prev) => {
          const index = prev.findIndex((c) => c.id === updatedConv.id);
          if (index > -1) {
            const next = [...prev];
            next[index] = updatedConv;
            return next;
          }
          return [updatedConv, ...prev];
        });
      }
    });

    // Kênh Presence (trạng thái online/offline)
    const unsubPresence = wsService.subscribe('/topic/chat/presence', (evt: PresenceEvent) => {
      if (evt && evt.userId) {
        setOnlineUsers((prev) => ({
          ...prev,
          [evt.userId]: evt.status === 'ONLINE',
        }));
      }
    });

    return () => {
      unsubWaiting();
      unsubPresence();
    };
  }, [currentUser, isAdmin]);

  // 4. Khi chọn một hội thoại để xem/chat
  const selectConversation = useCallback(async (conv: ConversationResponse) => {
    setActiveConv(conv);
    setMessagesLoading(true);
    setError(null);
    try {
      const msgsPage = await chatService.getMessages(conv.id, 0, 50);
      setMessages([...msgsPage.content].reverse());
    } catch (err: any) {
      console.error('Lỗi tải tin nhắn:', err);
      setError(err?.message || 'Không thể tải tin nhắn.');
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  // 5. Subscribe topic hội thoại đang chọn để nhận tin nhắn realtime
  useEffect(() => {
    if (!activeConv?.id) return;

    const topic = `/topic/chat/conversations/${activeConv.id}`;
    const unsub = wsService.subscribe(topic, (data: any) => {
      if (data && data.senderId) {
        const newMsg = data as ChatMessageResponse;
        setMessages((prev) => {
          const exists = prev.some(
            (m) =>
              m.id === newMsg.id ||
              (newMsg.clientMessageId && m.clientMessageId === newMsg.clientMessageId),
          );
          if (exists) {
            return prev.map((m) => (m.clientMessageId === newMsg.clientMessageId ? newMsg : m));
          }
          return [...prev, newMsg];
        });
      } else if (data && data.status) {
        setActiveConv((prev) => (prev ? { ...prev, ...data } : data));
      }
    });

    return () => {
      unsub();
    };
  }, [activeConv?.id]);

  // 6. Tiếp nhận hội thoại (Claim)
  const claimConversation = async (conversationId: number) => {
    setActionLoading(true);
    setError(null);
    try {
      const updated = await chatService.claimConversation(conversationId);
      // Cập nhật danh sách chờ và danh sách đang phụ trách
      setWaitingList((prev) => prev.filter((c) => c.id !== conversationId));
      setAssignedList((prev) => [updated, ...prev]);
      setActiveConv(updated);
      await selectConversation(updated);
    } catch (err: any) {
      console.error('Lỗi tiếp nhận hội thoại:', err);
      setError(err?.message || 'Không thể tiếp nhận hội thoại.');
    } finally {
      setActionLoading(false);
    }
  };

  // 7. Đóng hội thoại (Close)
  const closeConversation = async (conversationId: number) => {
    setActionLoading(true);
    setError(null);
    try {
      const updated = await chatService.closeConversation(conversationId);
      setAssignedList((prev) => prev.filter((c) => c.id !== conversationId));
      if (activeConv?.id === conversationId) {
        setActiveConv(updated);
      }
      loadConversations();
    } catch (err: any) {
      console.error('Lỗi đóng hội thoại:', err);
      setError(err?.message || 'Không thể đóng hội thoại.');
    } finally {
      setActionLoading(false);
    }
  };

  // 8. Admin phân công hoặc chuyển giao hội thoại
  const assignStaff = async (conversationId: number, staffId: string, reason?: string) => {
    setActionLoading(true);
    setError(null);
    try {
      const updated = await chatService.assignStaff(conversationId, staffId, reason);
      loadConversations();
      if (activeConv?.id === conversationId) {
        setActiveConv(updated);
      }
    } catch (err: any) {
      console.error('Lỗi phân công hội thoại:', err);
      setError(err?.message || 'Không thể phân công hội thoại.');
    } finally {
      setActionLoading(false);
    }
  };

  // 9. Admin mở lại hội thoại đã đóng
  const reopenConversation = async (conversationId: number) => {
    setActionLoading(true);
    setError(null);
    try {
      const updated = await chatService.reopenConversation(conversationId);
      loadConversations();
      if (activeConv?.id === conversationId) {
        setActiveConv(updated);
      }
    } catch (err: any) {
      console.error('Lỗi mở lại hội thoại:', err);
      setError(err?.message || 'Không thể mở lại hội thoại.');
    } finally {
      setActionLoading(false);
    }
  };

  // 10. Gửi tin nhắn văn bản
  const sendMessage = async (content: string) => {
    if (!content.trim() || !activeConv?.id) return;

    const clientMessageId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `client-${Date.now()}`;

    const payload = {
      conversationId: activeConv.id,
      clientMessageId,
      content: content.trim(),
      messageType: 'TEXT' as const,
    };

    try {
      if (wsService.isConnected()) {
        wsService.send('/app/chat.send', payload);
      } else {
        const saved = await chatService.sendMessageRest(activeConv.id, payload);
        setMessages((prev) => {
          if (prev.some((m) => m.id === saved.id)) return prev;
          return [...prev, saved];
        });
      }
    } catch (err: any) {
      console.error('Lỗi gửi tin nhắn:', err);
      setError(err?.message || 'Không thể gửi tin nhắn.');
    }
  };

  // 11. Gửi hình ảnh
  const sendImage = async (file: File, caption?: string) => {
    if (!file || !activeConv?.id) return;

    try {
      const uploaded = await chatService.uploadChatImage(file);
      const clientMessageId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `client-${Date.now()}`;

      const payload = {
        conversationId: activeConv.id,
        clientMessageId,
        content: caption || '',
        messageType: 'IMAGE' as const,
        attachmentUrl: uploaded.url,
      };

      if (wsService.isConnected()) {
        wsService.send('/app/chat.send', payload);
      } else {
        const saved = await chatService.sendMessageRest(activeConv.id, payload);
        setMessages((prev) => {
          if (prev.some((m) => m.id === saved.id)) return prev;
          return [...prev, saved];
        });
      }
    } catch (err: any) {
      console.error('Lỗi gửi ảnh:', err);
      setError(err?.message || 'Không thể tải ảnh lên.');
    }
  };

  return {
    waitingList,
    assignedList,
    allList,
    activeConv,
    messages,
    loading,
    messagesLoading,
    connected,
    actionLoading,
    error,
    onlineUsers,
    isAdmin,
    currentUser,
    selectConversation,
    claimConversation,
    closeConversation,
    assignStaff,
    reopenConversation,
    sendMessage,
    sendImage,
    refreshConversations: loadConversations,
  };
}
