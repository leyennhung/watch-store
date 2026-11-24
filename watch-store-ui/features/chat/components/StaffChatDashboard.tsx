'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import Image from 'next/image';
import {
  MessageSquare,
  Send,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Search,
  User,
  Clock,
  AlertCircle,
  ShieldAlert,
  ArrowRightLeft,
  X,
  Radio,
  ExternalLink,
} from 'lucide-react';
import { useStaffChat } from '@/features/chat/hooks/useStaffChat';
import { adminUserService } from '@/features/user/services/admin-user.service';
import type { AdminUser } from '@/features/user/types/admin-user.type';
import type { ConversationResponse } from '@/features/chat/types/chat.type';

type ActiveTab = 'WAITING' | 'ASSIGNED' | 'ALL';

export default function StaffChatDashboard() {
  const {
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
    refreshConversations,
  } = useStaffChat();

  const [activeTab, setActiveTab] = useState<ActiveTab>('WAITING');
  const [searchTerm, setSearchTerm] = useState('');
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sendingMessage, setSendingMessage] = useState(false);

  // Modal phân công lại cho Admin
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [staffList, setStaffList] = useState<AdminUser[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [assignReason, setAssignReason] = useState('');

  // Xem ảnh phóng to
  const [zoomedImageUrl, setZoomedImageUrl] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cuộn tin nhắn xuống đáy khi có tin mới hoặc đổi hội thoại
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Lấy danh sách hội thoại theo tab hiện tại
  const currentList = useMemo(() => {
    let list: ConversationResponse[] = [];
    if (activeTab === 'WAITING') list = waitingList;
    else if (activeTab === 'ASSIGNED') list = assignedList;
    else if (activeTab === 'ALL') list = allList;

    if (!searchTerm.trim()) return list;

    const term = searchTerm.toLowerCase();
    return list.filter(
      (c) =>
        c.customerName?.toLowerCase().includes(term) ||
        c.customerEmail?.toLowerCase().includes(term) ||
        c.id.toString().includes(term) ||
        c.lastMessagePreview?.toLowerCase().includes(term)
    );
  }, [activeTab, waitingList, assignedList, allList, searchTerm]);

  // Tải danh sách Staff cho Admin khi mở modal phân công
  const handleOpenAssignModal = async () => {
    if (!isAdmin) return;
    setIsAssignModalOpen(true);
    setLoadingStaff(true);
    try {
      const res = await adminUserService.getStaff({ page: 0, size: 50 });
      setStaffList(res.data || []);
      if (activeConv?.assignedStaffId) {
        setSelectedStaffId(activeConv.assignedStaffId);
      } else if (res.data && res.data.length > 0) {
        setSelectedStaffId(res.data[0].id);
      }
    } catch (err) {
      console.error('Lỗi tải danh sách nhân viên:', err);
    } finally {
      setLoadingStaff(false);
    }
  };

  const handleConfirmAssign = async () => {
    if (!activeConv || !selectedStaffId) return;
    await assignStaff(activeConv.id, selectedStaffId, assignReason);
    setIsAssignModalOpen(false);
    setAssignReason('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        alert('Dung lượng hình ảnh không được vượt quá 5MB.');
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

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !selectedFile) return;

    setSendingMessage(true);
    try {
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
    } finally {
      setSendingMessage(false);
    }
  };

  const formatTime = (isoString?: string | null) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const formatDate = (isoString?: string | null) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="flex h-[calc(100vh-80px)] flex-col bg-[#fbf8f2] text-stone-800">
      {/* THANH TIÊU ĐỀ TRÊN CÙNG */}
      <div className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-3.5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0f1f3d] text-[#f3e3b0]">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-[#0f1f3d]">
              Trung tâm Tư vấn & Trò chuyện Trực tuyến
            </h1>
            <p className="text-xs text-stone-500">
              Hỗ trợ khách hàng thời gian thực qua WebSocket & STOMP
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Trạng thái kết nối WebSocket */}
          <div className="flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
            <span className="font-medium text-stone-600">
              {connected ? 'Trạng thái: trực tuyến' : 'Trạng thái: Đang kết nối lại...'}
            </span>
          </div>

          {/* Nút làm mới danh sách */}
          {/* <button
            onClick={() => refreshConversations()}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-sm transition-colors hover:bg-stone-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Làm mới
          </button> */}
        </div>
      </div>

      {/* THÔNG BÁO LỖI NẾU CÓ */}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border-b border-red-200 px-6 py-2 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* NỘI DUNG CHÍNH: 2 CỘT */}
      <div className="flex flex-1 overflow-hidden">
        {/* CỘT TRÁI: DANH SÁCH HỘI THOẠI (SIDEBAR) */}
        <div className="flex w-96 flex-col border-r border-stone-200 bg-white">
          {/* TABS LỰA CHỌN */}
          <div className="flex border-b border-stone-200 bg-stone-50 p-1">
            <button
              onClick={() => setActiveTab('WAITING')}
              className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-all ${
                activeTab === 'WAITING'
                  ? 'bg-white text-[#0f1f3d] shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span>Chờ tiếp nhận</span>
              {waitingList.length > 0 && (
                <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {waitingList.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('ASSIGNED')}
              className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-all ${
                activeTab === 'ASSIGNED'
                  ? 'bg-white text-[#0f1f3d] shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span>Đang phụ trách</span>
              {assignedList.length > 0 && (
                <span className="rounded-full bg-[#0f1f3d] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {assignedList.length}
                </span>
              )}
            </button>

            {isAdmin && (
              <button
                onClick={() => setActiveTab('ALL')}
                className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-all ${
                  activeTab === 'ALL'
                    ? 'bg-white text-[#0f1f3d] shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>Tất cả</span>
                {allList.length > 0 && (
                  <span className="rounded-full bg-stone-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {allList.length}
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Ô TÌM KIẾM */}
          <div className="border-b border-stone-200 p-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                type="text"
                placeholder="Tìm khách hàng, email hoặc ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-stone-200 bg-stone-50 pl-9 pr-3 py-2 text-xs text-stone-800 placeholder-stone-400 focus:border-[#0f1f3d] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* DANH SÁCH CUỘC TRÒ CHUYỆN */}
          <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
            {loading && currentList.length === 0 ? (
              <div className="flex h-32 items-center justify-center">
                <RefreshCw className="h-5 w-5 animate-spin text-stone-400" />
              </div>
            ) : currentList.length === 0 ? (
              <div className="flex h-48 flex-col items-center justify-center p-6 text-center text-stone-400">
                <MessageSquare className="h-10 w-10 stroke-[1.5] mb-2 text-stone-300" />
                <p className="text-xs font-medium">Không có cuộc trò chuyện nào</p>
                <p className="text-[11px] text-stone-400 mt-1">
                  {activeTab === 'WAITING'
                    ? 'Hiện không có khách hàng chờ tiếp nhận'
                    : activeTab === 'ASSIGNED'
                    ? 'Bạn chưa phụ trách cuộc trò chuyện nào'
                    : 'Chưa có dữ liệu'}
                </p>
              </div>
            ) : (
              currentList.map((conv) => {
                const isSelected = activeConv?.id === conv.id;
                const isOnline = onlineUsers[conv.customerId] ?? false;

                return (
                  <button
                    key={conv.id}
                    onClick={() => selectConversation(conv)}
                    className={`w-full text-left p-3.5 transition-colors flex items-start gap-3 hover:bg-stone-50 ${
                      isSelected
                        ? 'bg-[#f4efe4] border-l-4 border-[#0f1f3d]'
                        : 'border-l-4 border-transparent'
                    }`}
                  >
                    {/* Avatar Initials + Online Dot */}
                    <div className="relative shrink-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0f1f3d] text-xs font-bold text-[#f3e3b0]">
                        {conv.customerName
                          ? conv.customerName.charAt(0).toUpperCase()
                          : 'K'}
                      </div>
                      <span
                        title={isOnline ? 'Đang trực tuyến' : 'Ngoại tuyến'}
                        className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                          isOnline ? 'bg-emerald-500' : 'bg-stone-300'
                        }`}
                      />
                    </div>

                    {/* Chi tiết hội thoại */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="truncate text-xs font-bold text-stone-900">
                          {conv.customerName || conv.customerEmail || `Khách hàng #${conv.id}`}
                        </h4>
                        <span className="shrink-0 text-[10px] text-stone-400">
                          {formatTime(conv.lastMessageAt || conv.createdAt)}
                        </span>
                      </div>

                      <p className="text-[11px] text-stone-500 truncate mt-0.5">
                        {conv.customerEmail}
                      </p>

                      <p className="text-xs text-stone-600 truncate mt-1">
                        {conv.lastMessagePreview || (
                          <span className="italic text-stone-400">Chưa có tin nhắn...</span>
                        )}
                      </p>

                      {/* Trạng thái & Nhân viên phụ trách */}
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        {conv.status === 'WAITING' && (
                          <span className="inline-flex items-center rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                            Đang chờ
                          </span>
                        )}
                        {conv.status === 'ACTIVE' && (
                          <span className="inline-flex items-center rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                            Đang xử lý
                          </span>
                        )}
                        {conv.status === 'CLOSED' && (
                          <span className="inline-flex items-center rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-stone-600">
                            Đã kết thúc
                          </span>
                        )}

                        {conv.assignedStaffName && (
                          <span className="text-[10px] text-stone-500 truncate">
                            NV: {conv.assignedStaffName}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* CỘT PHẢI: KHUNG CHAT & CHI TIẾT */}
        <div className="flex flex-1 flex-col bg-[#fdfcf9]">
          {!activeConv ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-stone-400">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm border border-stone-200 text-[#0f1f3d]">
                <MessageSquare className="h-8 w-8 stroke-[1.5]" />
              </div>
              <h3 className="font-serif text-base font-bold text-stone-700">
                Chưa chọn cuộc trò chuyện nào
              </h3>
              <p className="max-w-sm text-xs text-stone-500 mt-1 leading-relaxed">
                Hãy nhấp vào một cuộc trò chuyện từ danh sách bên trái để xem lịch sử tin nhắn, tiếp nhận yêu cầu hỗ trợ hoặc phản hồi khách hàng.
              </p>
            </div>
          ) : (
            <>
              {/* HEADER KHUNG CHAT */}
              <div className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0f1f3d] font-bold text-sm text-[#f3e3b0]">
                      {activeConv.customerName
                        ? activeConv.customerName.charAt(0).toUpperCase()
                        : 'K'}
                    </div>
                    <span
                      className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                        onlineUsers[activeConv.customerId] ? 'bg-emerald-500' : 'bg-stone-300'
                      }`}
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-stone-900">
                        {activeConv.customerName || `Khách hàng #${activeConv.id}`}
                      </h3>
                      <span className="text-xs text-stone-400">({activeConv.customerEmail})</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-stone-500 mt-0.5">
                      <span>
                        {onlineUsers[activeConv.customerId] ? (
                          <span className="font-medium text-emerald-600">Đang trực tuyến</span>
                        ) : (
                          <span>Ngoại tuyến</span>
                        )}
                      </span>
                      <span>•</span>
                      <span>
                        Mã phiên: <strong className="font-mono text-stone-700">#{activeConv.id}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Phụ trách:{' '}
                        <strong className="text-stone-700">
                          {activeConv.assignedStaffName || 'Chưa có'}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* CÁC NÚT THAO TÁC (ACTIONS) */}
                <div className="flex items-center gap-2">
                  {/* TIẾP NHẬN HỘI THOẠI (CLAIM) NẾU ĐANG WAITING */}
                  {activeConv.status === 'WAITING' && (
                    <button
                      onClick={() => claimConversation(activeConv.id)}
                      disabled={actionLoading}
                      className="flex items-center gap-1.5 rounded-lg bg-[#0f1f3d] px-4 py-2 text-xs font-semibold text-[#f3e3b0] shadow-sm transition hover:bg-[#16305c] disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {actionLoading ? 'Đang tiếp nhận...' : 'Tiếp nhận hội thoại'}
                    </button>
                  )}

                  {/* ĐÓNG HỘI THOẠI (CLOSE) NẾU ĐANG ACTIVE */}
                  {activeConv.status === 'ACTIVE' && (
                    <button
                      onClick={() => {
                        if (confirm('Bạn có chắc chắn muốn kết thúc cuộc trò chuyện này?')) {
                          closeConversation(activeConv.id);
                        }
                      }}
                      disabled={actionLoading}
                      className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" />
                      Đóng hội thoại
                    </button>
                  )}

                  {/* ADMIN: PHÂN CÔNG LẠI */}
                  {isAdmin && activeConv.status !== 'CLOSED' && (
                    <button
                      onClick={handleOpenAssignModal}
                      disabled={actionLoading}
                      className="flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
                    >
                      <ArrowRightLeft className="h-4 w-4" />
                      Phân công
                    </button>
                  )}

                  {/* ADMIN: MỞ LẠI HỘI THOẠI NẾU ĐÃ CLOSED */}
                  {isAdmin && activeConv.status === 'CLOSED' && (
                    <button
                      onClick={() => reopenConversation(activeConv.id)}
                      disabled={actionLoading}
                      className="flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Mở lại hội thoại
                    </button>
                  )}
                </div>
              </div>

              {/* THANH BÁO TRẠNG THÁI WAITING NẾU CHƯA TIẾP NHẬN */}
              {activeConv.status === 'WAITING' && (
                <div className="flex items-center justify-between bg-amber-50 border-b border-amber-200 px-6 py-2.5 text-xs text-amber-800">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      Hội thoại đang ở trạng thái <strong>Chờ tiếp nhận</strong>. Hãy bấm{' '}
                      <strong>&quot;Tiếp nhận hội thoại&quot;</strong> để bắt đầu trò chuyện cùng khách hàng.
                    </span>
                  </div>
                  <button
                    onClick={() => claimConversation(activeConv.id)}
                    disabled={actionLoading}
                    className="shrink-0 rounded bg-amber-600 px-3 py-1 font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                  >
                    Tiếp nhận ngay
                  </button>
                </div>
              )}

              {/* VÙNG HIỂN THỊ TIN NHẮN */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messagesLoading ? (
                  <div className="flex h-full items-center justify-center">
                    <RefreshCw className="h-6 w-6 animate-spin text-stone-400" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-stone-400">
                    <MessageSquare className="h-8 w-8 mb-2 stroke-[1.5]" />
                    <p className="text-xs">Chưa có tin nhắn nào trong hội thoại này.</p>
                  </div>
                ) : (
                  // messages.map((msg) => {
                  //   const isStaffOrAdmin = msg.senderRole === 'STAFF' || msg.senderRole === 'ADMIN';
                  //   const isSelf = msg.senderId === currentUser?.userId;
                  messages.map((msg) => {
                      // Xác định tin nhắn thuộc khách hàng của hội thoại
                      const isCustomerMessage =
                        msg.senderId === activeConv.customerId;

                      // Tin nhắn của đội ngũ hỗ trợ
                      const isSupportMessage = !isCustomerMessage;

                    return (
                      <div
                        key={msg.id || msg.clientMessageId}
                        // className={`flex flex-col ${isStaffOrAdmin ? 'items-end' : 'items-start'}`}
                        className={`flex flex-col ${isCustomerMessage ? 'items-start' : 'items-end'}`}
                      >
                        {/* Tên người gửi & vai trò */}
                        <div className="flex items-center gap-1.5 px-1 mb-1 text-[11px] text-stone-400">
                          <span className="font-semibold text-stone-700">
                            {/* {msg.senderName || (isStaffOrAdmin ? 'Tư vấn viên' : 'Khách hàng')} */}
                            {msg.senderName || (isCustomerMessage ? 'Khách hàng' : 'Tư vấn viên')}
                          </span>
                          {msg.senderRole === 'ADMIN' && (
                            <span className="rounded bg-rose-100 px-1 py-0.2 text-[9px] font-bold text-rose-700">
                              Quản trị viên
                            </span>
                          )}
                          {msg.senderRole === 'STAFF' && (
                            <span className="rounded bg-indigo-100 px-1 py-0.2 text-[9px] font-bold text-indigo-700">
                              Nhân viên
                            </span>
                          )}
                          <span>•</span>
                          <span>{formatTime(msg.createdAt)}</span>
                        </div>

                        {/* Nội dung bóng chat */}
                        <div
                          // className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-xs shadow-xs ${
                          //   isStaffOrAdmin
                          //     ? 'rounded-tr-none bg-[#0f1f3d] text-white'
                          //     : 'rounded-tl-none bg-white border border-stone-200 text-stone-800'
                          // }`}
                          className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-xs shadow-xs ${
                            isCustomerMessage
                              ? 'rounded-tl-none bg-white border border-stone-200 text-stone-800'
                              : 'rounded-tr-none bg-[#0f1f3d] text-white'
                          }`}
                        >
                          {/* Hình ảnh đính kèm (nếu có) */}
                          {msg.attachmentUrl && (
                            <div className="mb-2 overflow-hidden rounded-lg">
                              <img
                                src={msg.attachmentUrl}
                                alt="Hình ảnh đính kèm"
                                onClick={() => setZoomedImageUrl(msg.attachmentUrl)}
                                className="max-h-60 w-auto cursor-pointer rounded-lg object-contain transition-transform hover:scale-[1.02]"
                              />
                            </div>
                          )}

                          {/* Nội dung văn bản */}
                          {msg.content && (
                            <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* FOOTER NHẬP TIN NHẮN */}
              <div className="border-t border-stone-200 bg-white p-4">
                {activeConv.status === 'CLOSED' ? (
                  <div className="rounded-lg bg-stone-100 p-3 text-center text-xs text-stone-500">
                    Cuộc trò chuyện này đã kết thúc vào{' '}
                    <strong>{formatDate(activeConv.closedAt)} {formatTime(activeConv.closedAt)}</strong>.
                  </div>
                ) : (
                  <form onSubmit={handleSend} className="space-y-2">
                    {/* Ảnh đã chọn để gửi */}
                    {previewUrl && (
                      <div className="relative inline-block rounded-lg border border-stone-200 p-1 bg-stone-50">
                        <img
                          src={previewUrl}
                          alt="Xem trước hình ảnh"
                          className="h-20 w-20 rounded object-cover"
                        />
                        <button
                          type="button"
                          onClick={handleClearFile}
                          className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-stone-700 text-white shadow hover:bg-black"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      {/* Nút chọn ảnh */}
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={activeConv.status === 'WAITING' || sendingMessage}
                        title="Đính kèm hình ảnh (tối đa 5MB)"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-300 text-stone-600 transition hover:bg-stone-50 disabled:opacity-40"
                      >
                        <ImageIcon className="h-4 w-4" />
                      </button>

                      {/* Ô nhập tin nhắn */}
                      <input
                        type="text"
                        placeholder={
                          activeConv.status === 'WAITING'
                            ? 'Vui lòng bấm Tiếp nhận hội thoại trước khi trả lời...'
                            : 'Nhập tin nhắn phản hồi khách hàng (Enter để gửi)...'
                        }
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        disabled={activeConv.status === 'WAITING' || sendingMessage}
                        className="flex-1 rounded-lg border border-stone-300 px-4 py-2.5 text-xs text-stone-800 placeholder-stone-400 focus:border-[#0f1f3d] focus:outline-none disabled:bg-stone-50"
                      />

                      {/* Nút gửi */}
                      <button
                        type="submit"
                        disabled={
                          activeConv.status === 'WAITING' ||
                          (!inputText.trim() && !selectedFile) ||
                          sendingMessage
                        }
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0f1f3d] text-[#f3e3b0] transition hover:bg-[#16305c] disabled:opacity-40"
                      >
                        {sendingMessage ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* MODAL PHÂN CÔNG / CHUYỂN GIAO CHO ADMIN */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="font-serif text-base font-bold text-[#0f1f3d]">
                Phân công / Chuyển giao Hội thoại
              </h3>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Chọn nhân viên phụ trách:
                </label>
                {loadingStaff ? (
                  <div className="flex items-center gap-2 py-2 text-xs text-stone-500">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Đang tải danh sách nhân viên...
                  </div>
                ) : (
                  <select
                    value={selectedStaffId}
                    onChange={(e) => setSelectedStaffId(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 p-2.5 text-xs text-stone-800 focus:border-[#0f1f3d] focus:outline-none"
                  >
                    {staffList.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.fullName || st.email} ({st.roles.join(', ')})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Lý do phân công / chuyển giao (tùy chọn):
                </label>
                <textarea
                  rows={3}
                  value={assignReason}
                  onChange={(e) => setAssignReason(e.target.value)}
                  placeholder="Ví dụ: Chuyển giao ca trực, khách hàng yêu cầu tư vấn chuyên sâu..."
                  className="w-full rounded-lg border border-stone-300 p-2.5 text-xs text-stone-800 focus:border-[#0f1f3d] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="rounded-lg border border-stone-300 px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleConfirmAssign}
                disabled={actionLoading || !selectedStaffId}
                className="rounded-lg bg-[#0f1f3d] px-4 py-2 text-xs font-semibold text-[#f3e3b0] hover:bg-[#16305c] disabled:opacity-50"
              >
                {actionLoading ? 'Đang thực hiện...' : 'Xác nhận phân công'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PHÓNG TO ẢNH KHI NHẤP */}
      {zoomedImageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setZoomedImageUrl(null)}
        >
          <div className="relative max-h-[90vh] max-w-[90vw]">
            <img
              src={zoomedImageUrl}
              alt="Ảnh phóng to"
              className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain"
            />
            <button
              onClick={() => setZoomedImageUrl(null)}
              className="absolute -top-10 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/40"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
