'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useCustomerChat } from '@/features/chat/hooks/useCustomerChat';
import { getAuthUser } from '@/lib/auth/user-storage';

export default function CustomerChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentUser = getAuthUser();
  const {
    conversation,
    messages,
    loading,
    connected,
    sending,
    uploading,
    error,
    sendMessage,
    sendImage,
  } = useCustomerChat(isOpen);

  // Tự động cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Kiểm tra dung lượng tối đa 5MB
      if (file.size > 5 * 1024 * 1024) {
        alert('Dung lượng ảnh không được vượt quá 5MB');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedFile) return;

    if (selectedFile) {
      const file = selectedFile;
      const caption = inputText.trim();
      handleClearFile();
      setInputText('');
      await sendImage(file, caption);
    } else if (inputText.trim()) {
      const text = inputText.trim();
      setInputText('');
      await sendMessage(text);
    }
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* NÚT TRÒN MỞ CHAT */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group flex h-14 w-14 items-center justify-center rounded-full bg-[#0f1f3d] text-[#f3e3b0] shadow-2xl transition-all duration-300 hover:scale-110 hover:bg-[#16305c]"
          aria-label="Mở cửa sổ tư vấn trực tuyến"
        >
          <svg
            className="h-7 w-7 transition-transform group-hover:rotate-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#9a7b3c] opacity-75"></span>
            <span className="relative inline-flex h-4 w-4 rounded-full bg-[#9a7b3c]"></span>
          </span>
        </button>
      )}

      {/* CỬA SỔ CHAT */}
      {isOpen && (
        <div className="flex h-[540px] w-[380px] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl transition-all duration-300 sm:w-[400px]">
          {/* HEADER */}
          <div className="flex items-center justify-between border-b border-stone-100 bg-[#0f1f3d] px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#9a7b3c] text-xs font-bold text-white shadow-inner">
                {conversation?.assignedStaffName
                  ? conversation.assignedStaffName.charAt(0).toUpperCase()
                  : 'H'}
                <span
                  className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#0f1f3d] ${
                    connected ? 'bg-emerald-500' : 'bg-stone-400'
                  }`}
                  title={connected ? 'Đang kết nối Realtime' : 'Mất kết nối'}
                />
              </div>
              <div>
                <h4 className="font-display text-sm font-semibold tracking-wide text-[#f3e3b0]">
                  {conversation?.assignedStaffName || 'Tư vấn viên HORLOGE'}
                </h4>
                <p className="text-[10px] text-stone-300">
                  {conversation?.status === 'WAITING'
                    ? 'Đang chờ nhân viên tiếp nhận...'
                    : conversation?.status === 'CLOSED'
                    ? 'Hội thoại đã kết thúc'
                    : 'Đang hỗ trợ bạn'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1.5 text-stone-300 transition hover:bg-white/10 hover:text-white"
              aria-label="Đóng chat"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* NỘI DUNG CHAT */}
          <div className="flex-1 overflow-y-auto bg-[#faf7f0]/60 p-4 space-y-3 text-xs">
            {/* THÔNG BÁO CHƯA ĐĂNG NHẬP */}
            {!currentUser && (
              <div className="mt-16 text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f3e3b0]/50 text-[#0f1f3d]">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <p className="text-stone-600 font-medium">Vui lòng đăng nhập để trò chuyện với chuyên viên.</p>
                <Link
                  href="/login"
                  className="inline-block rounded-full bg-[#0f1f3d] px-5 py-2 text-xs font-semibold text-white shadow hover:bg-[#16305c]"
                >
                  Đăng nhập ngay
                </Link>
              </div>
            )}

            {/* LOADING */}
            {currentUser && loading && (
              <div className="flex h-full items-center justify-center">
                <p className="text-stone-400">Đang tải cuộc trò chuyện...</p>
              </div>
            )}

            {/* DANH SÁCH TIN NHẮN */}
            {currentUser && !loading && (
              <>
                <div className="text-center my-2">
                  <span className="rounded-full bg-stone-200/80 px-2.5 py-1 text-[10px] text-stone-500 font-medium">
                    Cuộc trò chuyện bảo mật với HORLOGE Geneve
                  </span>
                </div>

                {messages.length === 0 && (
                  <div className="mt-8 text-center text-stone-500 text-xs">
                    <p>Chào mừng quý khách đến với HORLOGE!</p>
                    <p className="mt-1 text-stone-400 text-[11px]">
                      Hãy đặt câu hỏi về mẫu đồng hồ, chế độ bảo hành hoặc tình trạng đơn hàng.
                    </p>
                  </div>
                )}

                {messages.map((msg) => {
                  const isMe = msg.senderId === currentUser.userId;
                  return (
                    <div
                      key={msg.id || msg.clientMessageId}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-end gap-1.5 max-w-[82%]">
                        {!isMe && (
                          <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#0f1f3d] text-[10px] font-bold text-white">
                            H
                          </div>
                        )}
                        <div
                          className={`rounded-2xl px-3.5 py-2.5 shadow-sm break-words ${
                            isMe
                              ? 'bg-[#0f1f3d] text-white rounded-br-none'
                              : 'bg-white text-stone-800 border border-stone-200/80 rounded-bl-none'
                          }`}
                        >
                          {msg.messageType === 'IMAGE' && msg.attachmentUrl && (
                            <div className="mb-1.5 overflow-hidden rounded-lg">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={msg.attachmentUrl}
                                alt="Ảnh đính kèm"
                                className="max-h-48 w-full object-cover transition hover:scale-105"
                                onClick={() => window.open(msg.attachmentUrl || '', '_blank')}
                              />
                            </div>
                          )}
                          {msg.content && <p className="leading-relaxed">{msg.content}</p>}
                        </div>
                      </div>
                      <span className="mt-1 px-1 text-[9px] text-stone-400">
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* PREVIEW ẢNH NẾU ĐANG CHỌN */}
          {previewUrl && (
            <div className="relative border-t border-stone-100 bg-stone-50 p-2 flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Preview" className="h-12 w-12 rounded object-cover border" />
              <div className="flex-1 text-[11px] text-stone-600 truncate">
                {selectedFile?.name}
              </div>
              <button
                type="button"
                onClick={handleClearFile}
                className="text-stone-400 hover:text-red-500 p-1"
                title="Bỏ chọn ảnh"
              >
                ✕
              </button>
            </div>
          )}

          {/* FOOTER FORM NHẬP TIN NHẮN */}
          {currentUser && (
            <form onSubmit={handleSubmit} className="border-t border-stone-200 bg-white p-2.5">
              {error && <p className="mb-2 text-[10px] text-red-500 truncate">{error}</p>}
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full p-2 text-stone-500 transition hover:bg-stone-100 hover:text-[#0f1f3d]"
                  title="Gửi hình ảnh"
                  disabled={uploading || sending}
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </button>

                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Nhập nội dung tư vấn..."
                  className="flex-1 rounded-full border border-stone-200 bg-stone-50 px-4 py-2 text-xs text-stone-800 outline-none transition focus:border-[#9a7b3c] focus:bg-white"
                  disabled={uploading || sending}
                />

                <button
                  type="submit"
                  disabled={uploading || sending || (!inputText.trim() && !selectedFile)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0f1f3d] text-[#f3e3b0] transition hover:bg-[#16305c] disabled:opacity-40"
                  aria-label="Gửi tin nhắn"
                >
                  {sending || uploading ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
