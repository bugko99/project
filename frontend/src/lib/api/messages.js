import api from './client';

export const messageAPI = {
  getRooms: async () => {
    const response = await api.get('/messages/rooms');
    return response.data;
  },

  getOrCreateDirectRoom: async (otherUserId) => {
    const response = await api.post('/messages/rooms/direct', { otherUserId });
    return response.data;
  },

  createGroupRoom: async (data) => {
    const response = await api.post('/messages/rooms/group', data);
    return response.data;
  },

  getRoomById: async (chatRoomId) => {
    const response = await api.get(`/messages/rooms/${chatRoomId}`);
    return response.data;
  },

  getRoomMembers: async (chatRoomId) => {
    const response = await api.get(`/messages/rooms/${chatRoomId}/members`);
    return response.data;
  },

  addRoomMember: async (chatRoomId, userId) => {
    const response = await api.post(`/messages/rooms/${chatRoomId}/members`, { userId });
    return response.data;
  },

  removeRoomMember: async (chatRoomId, userId) => {
    const response = await api.delete(`/messages/rooms/${chatRoomId}/members/${userId}`);
    return response.data;
  },

  getRoomMessages: async (chatRoomId) => {
    const response = await api.get(`/messages/rooms/${chatRoomId}/messages`);
    return response.data;
  },

  sendToRoom: async (chatRoomId, data) => {
    const response = await api.post(`/messages/rooms/${chatRoomId}`, data);
    return response.data;
  },

  sendToRoomWithFile: async (chatRoomId, data) => {
    const formData = new FormData();
    if (data.content) formData.append('content', data.content);
    if (data.projectId) formData.append('projectId', String(data.projectId));
    if (data.file) formData.append('file', data.file);
    formData.append('message_type', 'file');
    const response = await api.post(`/messages/rooms/${chatRoomId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  markRoomAsRead: async (chatRoomId) => {
    const response = await api.put(`/messages/rooms/${chatRoomId}/read`);
    return response.data;
  },

  getUnreadCounts: async () => {
    const response = await api.get('/messages/unread-count');
    return response.data;
  },

  getAdminContact: async () => {
    const response = await api.get('/messages/admin-contact');
    return response.data;
  },

  getChatUsers: async () => {
    const response = await api.get('/messages/users');
    return response.data;
  },

  getProjectsLatestMessage: async () => {
    const response = await api.get('/messages/projects/latest');
    return response.data;
  },

  getMessages: async (otherUserId) => {
    const room = await messageAPI.getOrCreateDirectRoom(otherUserId);
    return messageAPI.getRoomMessages(room.chat_room_id);
  },

  getProjectMessages: async (projectId, type) => {
    const params = type ? { type } : {};
    const response = await api.get(`/messages/project/${projectId}`, { params });
    return response.data;
  },

  send: async (data) => {
    const { content, receiverId, projectId, type } = data;
    const response = await api.post('/messages', { content, receiverId, projectId, type });
    return response.data;
  },

  sendWithFile: async (data) => {
    const { content, file, receiverId, projectId, type } = data;
    const formData = new FormData();
    if (content) formData.append('content', content);
    if (receiverId) formData.append('receiverId', String(receiverId));
    if (projectId) formData.append('projectId', String(projectId));
    if (type) formData.append('type', type);
    if (file) formData.append('file', file);
    const response = await api.post('/messages', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  sendMessage: async (chatRoomId, content, file) => {
    if (file) return messageAPI.sendToRoomWithFile(chatRoomId, { content, file });
    return messageAPI.sendToRoom(chatRoomId, { content });
  },

  markAsRead: async (otherUserId) => {
    const response = await api.put(`/messages/read/${otherUserId}`);
    return response.data;
  },

  markProjectAsRead: async (projectId) => {
    const response = await api.put(`/messages/read/project/${projectId}`);
    return response.data;
  },

  getUnreadCount: async () => {
    const response = await api.get('/messages/unread-count');
    return response.data;
  },

  getProjectUnreadCounts: async () => {
    const response = await api.get('/messages/unread-count/projects');
    return response.data;
  },
};
