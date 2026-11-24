'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { chatService } from '@/features/chat/services/chat.service';
import { wsService } from '@/features/chat/services/websocket.service';
import type {
  ChatMessageResponse,
  ConversationResponse,
} from '@/features/chat/types/chat.type';
import { getAuthUser } from '@/lib/auth/user-storage';

export function useCustomerChat(isOpen: boolean) {
  const [conversation, setConversation] = useState<ConversationResponse | null>(null);
  const [messages, setMessages] = useState<ChatMessageResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentUser = getAuthUser();
  const convRef = useRef<ConversationResponse | null>(null);
  convRef.current = conversation;

  // 1. Theo dõi trạng thái WebSocket
  useEffect(() => {
    if (!isOpen || !currentUser) return;
    const unsub = wsService.onStatusChange((c) => setConnected(c));
    return unsub;
  }, [isOpen, currentUser]);

  // 2. Tải hội thoại khi mở widget
  const initChat = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    setError(null);
    try {
      const conv = await chatService.getOrCreateCustomerConversation();
      setConversation(conv);

      const msgsPage = await chatService.getMessages(conv.id, 0, 50);
      // Backend trả về DESC -> Đảo ngược lại để tin cũ trên, tin mới dưới
      setMessages([...msgsPage.content].reverse());

      // Kết nối WebSocket nếu chưa kết nối
      wsService.connect();
    } catch (err: any) {
      console.error('Lỗi khởi tạo chat:', err);
      setError(err?.message || 'Không thể kết nối dịch vụ hỗ trợ');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (isOpen && currentUser && !conversation) {
      initChat();
    }
  }, [isOpen, currentUser, conversation, initChat]);

  // 3. Subscribe topic hội thoại để nhận tin nhắn realtime
  useEffect(() => {
    if (!conversation?.id || !isOpen) return;

    const topic = `/topic/chat/conversations/${conversation.id}`;
    const unsub = wsService.subscribe(topic, (data: any) => {
      // Nếu là tin nhắn mới
      if (data && data.senderId) {
        const newMsg = data as ChatMessageResponse;
        setMessages((prev) => {
          // Tránh hiển thị trùng lặp theo id hoặc clientMessageId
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
      }
      // Nếu là cập nhật trạng thái hội thoại (nhân viên tiếp nhận, đóng,...)
      else if (data && data.status) {
        setConversation((prev) => (prev ? { ...prev, ...data } : data));
      }
    });

    return () => {
      unsub();
    };
  }, [conversation?.id, isOpen]);

  // 4. Gửi tin nhắn văn bản
  const sendMessage = async (content: string) => {
    if (!content.trim() || !conversation?.id || sending) return;

    setSending(true);
    setError(null);
    const clientMessageId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `client-${Date.now()}`;

    const payload = {
      conversationId: conversation.id,
      clientMessageId,
      content: content.trim(),
      messageType: 'TEXT' as const,
    };

    try {
      if (wsService.isConnected()) {
        wsService.send('/app/chat.send', payload);
      } else {
        // Fallback gửi qua REST API
        const saved = await chatService.sendMessageRest(conversation.id, payload);
        setMessages((prev) => {
          if (prev.some((m) => m.id === saved.id)) return prev;
          return [...prev, saved];
        });
      }
    } catch (err: any) {
      console.error('Lỗi gửi tin nhắn:', err);
      setError(err?.message || 'Không thể gửi tin nhắn.');
    } finally {
      setSending(false);
    }
  };

  // 5. Gửi hình ảnh
  const sendImage = async (file: File, caption?: string) => {
    if (!file || !conversation?.id || uploading) return;

    setUploading(true);
    setError(null);
    try {
      // 1. Upload lên Cloudinary qua REST API
      const uploaded = await chatService.uploadChatImage(file);

      // 2. Gửi tin nhắn chứa attachmentUrl
      const clientMessageId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `client-${Date.now()}`;

      const payload = {
        conversationId: conversation.id,
        clientMessageId,
        content: caption || '',
        messageType: 'IMAGE' as const,
        attachmentUrl: uploaded.url,
      };

      if (wsService.isConnected()) {
        wsService.send('/app/chat.send', payload);
      } else {
        const saved = await chatService.sendMessageRest(conversation.id, payload);
        setMessages((prev) => {
          if (prev.some((m) => m.id === saved.id)) return prev;
          return [...prev, saved];
        });
      }
    } catch (err: any) {
      console.error('Lỗi gửi ảnh:', err);
      setError(err?.message || 'Không thể tải ảnh lên.');
    } finally {
      setUploading(false);
    }
  };

  return {
    conversation,
    messages,
    loading,
    connected,
    sending,
    uploading,
    error,
    sendMessage,
    sendImage,
    refreshChat: initChat,
  };
}
