<template>
  <div class="visitor-feedback">
    <div class="feedback-layout">
      
      <aside class="chat-list" :class="{ 'mobile-hidden': selectedChat }">
        <div class="chat-list-header">
          <h3><i class="fas fa-comments"></i> {{ t.inbox }}</h3>
        </div>
        
        <div class="chats-container">
          <div v-if="loading" class="pulse-loading">
            <div v-for="i in 5" :key="i" class="pulse-chat-item"></div>
          </div>
          
          <div v-else-if="chats.length === 0" class="empty-inbox">
            <i class="fas fa-envelope-open-text"></i>
            <p>{{ t.noMessages }}</p>
          </div>

          <div 
            v-else 
            v-for="chat in chats" 
            :key="chat.id" 
            class="chat-item"
            :class="{ 'active': selectedChat?.id === chat.id, 'unread': chat.unread }"
            @click="selectChat(chat)"
          >
            <div class="chat-avatar">
              <i class="fas fa-shield-alt"></i>
              <span v-if="chat.unread" class="unread-dot"></span>
            </div>
            <div class="chat-info">
              <div class="chat-title-row">
                <span class="chat-user">Admin #{{ chat.adminId }}</span>
                <span class="chat-time">{{ chat.lastMessageTime }}</span>
              </div>
              <p class="chat-preview">{{ chat.lastMessage }}</p>
              <div class="chat-meta">
                <span class="chat-tag">#{{ chat.refNo }}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      
      <main class="chat-window" :class="{ 'mobile-visible': selectedChat }">
        <div v-if="!selectedChat" class="no-selection">
          <div class="no-selection-content glass-card">
            <i class="fas fa-paper-plane"></i>
            <h3>{{ t.selectChat }}</h3>
            <p>{{ t.selectChatDesc }}</p>
          </div>
        </div>

        <template v-else>
          <div class="chat-window-header">
            <button @click="selectedChat = null" class="back-to-list mobile-only">
              <i class="fas fa-chevron-left"></i>
            </button>
            <div class="active-chat-info">
              <div class="active-avatar">
                <i class="fas fa-user-shield"></i>
              </div>
              <div class="active-text">
                <h3>Admin Team</h3>
                <p>{{ t.chatRef }}: #{{ selectedChat.refNo }}</p>
              </div>
            </div>
          </div>

          
          <div class="messages-area" ref="messagesArea">
            <div 
              v-for="msg in selectedChat.messages" 
              :key="msg.id" 
              class="message-wrapper"
              :class="msg.senderEmail === visitorEmail ? 'sent' : 'received'"
            >
              <div class="message-bubble">
                <p>{{ msg.content }}</p>
                <span class="message-time">{{ msg.time }}</span>
              </div>
            </div>
          </div>

          
          <div class="message-input-area">
            <textarea 
              v-model="newMessage" 
              :placeholder="t.typePlaceholder" 
              @keydown.enter.prevent="sendMessage"
              rows="1"
              ref="textInput"
            ></textarea>
            <button @click="sendMessage" class="btn-send" :disabled="!newMessage.trim()">
              <i class="fas fa-paper-plane"></i>
            </button>
          </div>
        </template>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue';
import { usePreferenceStore } from '@/stores/preference';

const preferenceStore = usePreferenceStore();

const visitorEmail = ref('visitor@pdg.com');
const loading = ref(true);
const selectedChat = ref(null);
const newMessage = ref('');
const messagesArea = ref(null);

const translations = {
  en: {
    inbox: 'Inbox',
    noMessages: 'No feedback from Admin yet.',
    selectChat: 'Select a Chat',
    selectChatDesc: 'Select a submission reference to view feedback and replies.',
    chatRef: 'Reference Number',
    typePlaceholder: 'Type your reply...',
    sending: 'Sending...',
  }
};

const t = computed(() => translations.en);

const chats = ref([]);

const fetchData = async () => {
  loading.value = true;
  await new Promise(r => setTimeout(r, 1000));
  
  chats.value = [
    { 
      id: 1, 
      adminId: '04', 
      refNo: 'EAS-219', 
      lastMessage: 'Mohon lampirkan ulang layout rack.', 
      lastMessageTime: '10:15',
      unread: true,
      messages: [
        { id: 101, senderEmail: 'admin@pdg.com', content: 'Halo, pengajuan EAS-219 Anda memerlukan revisi.', time: '09:00', date: 'Today' },
        { id: 102, senderEmail: 'admin@pdg.com', content: 'Mohon lampirkan ulang layout rack dalam format PDF yang lebih jelas.', time: '09:01', date: 'Today' },
        { id: 103, senderEmail: 'visitor@pdg.com', content: 'Baik admin, saya segera perbaiki.', time: '09:10', date: 'Today' },
        { id: 104, senderEmail: 'admin@pdg.com', content: 'Siap, kami tunggu.', time: '10:15', date: 'Today' }
      ]
    },
    { 
      id: 2, 
      adminId: '02', 
      refNo: 'EWP-215', 
      lastMessage: 'Terima kasih, pengajuan telah disetujui.', 
      lastMessageTime: 'Yesterday',
      unread: false,
      messages: [
        { id: 201, senderEmail: 'admin@pdg.com', content: 'QR Code telah aktif.', time: '14:00', date: 'Yesterday' },
        { id: 202, senderEmail: 'visitor@pdg.com', content: 'Terima kasih admin.', time: '14:05', date: 'Yesterday' },
        { id: 203, senderEmail: 'admin@pdg.com', content: 'Sama-sama. Selamat bekerja.', time: '14:10', date: 'Yesterday' }
      ]
    }
  ];
  
  loading.value = false;
};

const selectChat = (chat) => {
  selectedChat.value = chat;
  chat.unread = false;
  scrollToBottom();
};

const scrollToBottom = async () => {
  await nextTick();
  if (messagesArea.value) {
    messagesArea.value.scrollTop = messagesArea.value.scrollHeight;
  }
};

const sendMessage = () => {
  if (!newMessage.value.trim() || !selectedChat.value) return;
  
  const msg = {
    id: Date.now(),
    senderEmail: visitorEmail.value,
    content: newMessage.value,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date: 'Today'
  };
  
  selectedChat.value.messages.push(msg);
  selectedChat.value.lastMessage = newMessage.value;
  selectedChat.value.lastMessageTime = msg.time;
  
  newMessage.value = '';
  scrollToBottom();
};

onMounted(fetchData);
</script>

<style scoped>
.visitor-feedback {
  height: calc(100vh - 140px);
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0,0,0,0.03);
  border: 1px solid #f1f5f9;
}

.feedback-layout {
  display: flex;
  height: 100%;
}


.chat-list {
  width: 350px;
  border-right: 1px solid #f1f5f9;
  display: flex;
  flex-direction: column;
}

.chat-list-header {
  padding: 25px;
  border-bottom: 1px solid #f8fafc;
}

.chat-list-header h3 { font-size: 1.1rem; font-weight: 800; color: #1e293b; margin: 0; display: flex; align-items: center; gap: 10px; }

.chats-container {
  flex: 1;
  overflow-y: auto;
}

.chat-item {
  display: flex;
  gap: 15px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 1px solid #f8fafc;
}

.chat-item:hover { background: #f8fafc; }
.chat-item.active { background: #eff6ff; border-right: 3px solid #004999; }

.chat-avatar {
  width: 48px;
  height: 48px;
  background: #f1f5f9;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  font-size: 1.2rem;
  position: relative;
  flex-shrink: 0;
}

.unread-dot {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 12px;
  height: 12px;
  background: #004999;
  border: 2px solid white;
  border-radius: 50%;
}

.chat-info { flex: 1; min-width: 0; }
.chat-title-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; }
.chat-user { font-weight: 800; font-size: 0.95rem; color: #1e293b; }
.chat-time { font-size: 0.75rem; color: #94a3b8; }
.chat-preview { font-size: 0.82rem; color: #64748b; margin: 0 0 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.chat-tag { font-size: 0.72rem; font-weight: 800; color: #004999; background: #eef5ff; padding: 2px 8px; border-radius: 6px; }


.chat-window {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #fcfdfe;
}

.no-selection {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.no-selection-content { text-align: center; max-width: 300px; padding: 40px; }
.no-selection-content i { font-size: 3.5rem; color: #e2e8f0; margin-bottom: 20px; }
.no-selection-content h3 { color: #475569; margin: 0 0 10px; }
.no-selection-content p { color: #94a3b8; font-size: 0.88rem; line-height: 1.5; }


.chat-window-header {
  height: 80px;
  padding: 0 25px;
  display: flex;
  align-items: center;
  gap: 15px;
  border-bottom: 1px solid #f1f5f9;
  background: white;
}

.active-avatar {
  width: 44px;
  height: 44px;
  background: #004999;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.active-text h3 { font-size: 1rem; font-weight: 800; color: #1e293b; margin: 0; }
.active-text p { font-size: 0.75rem; color: #004999; font-weight: 700; margin: 2px 0 0; }

.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 25px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  background-image: radial-gradient(#e2e8f0 1px, transparent 1px);
  background-size: 20px 20px;
}

.message-wrapper { display: flex; width: 100%; }
.message-wrapper.sent { justify-content: flex-end; }

.message-bubble {
  max-width: 70%;
  padding: 14px 18px;
  border-radius: 18px;
  position: relative;
  box-shadow: 0 2px 10px rgba(0,0,0,0.02);
}

.received .message-bubble { 
  background: white; 
  color: #334155; 
  border-bottom-left-radius: 4px;
  border: 1px solid #f1f5f9;
}

.sent .message-bubble { 
  background: #004999; 
  color: white; 
  border-bottom-right-radius: 4px; 
}

.message-bubble p { margin: 0; font-size: 0.95rem; line-height: 1.5; }
.message-time { font-size: 0.68rem; opacity: 0.7; display: block; margin-top: 6px; text-align: right; font-weight: 600; }

.message-input-area {
  padding: 20px 25px;
  background: white;
  display: flex;
  gap: 15px;
  align-items: center;
  border-top: 1px solid #f1f5f9;
}

.message-input-area textarea {
  flex: 1;
  background: #f8fafc;
  border: 1px solid #f1f5f9;
  border-radius: 12px;
  padding: 12px 18px;
  font-family: inherit;
  font-size: 0.9rem;
  resize: none;
  outline: none;
  transition: all 0.2s;
}

.message-input-area textarea:focus { background: white; border-color: #004999; }

.btn-send {
  width: 48px;
  height: 48px;
  background: #004999;
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  transition: all 0.2s;
}

.btn-send:hover:not(:disabled) { transform: scale(1.05); background: #003670; }
.btn-send:disabled { opacity: 0.4; cursor: not-allowed; }


@media (max-width: 768px) {
  .chat-list { 
    width: 100%; 
    display: none; 
  }
  .chat-list.mobile-hidden { display: none; }
  .chat-list:not(.mobile-hidden) { display: flex; }
  
  .chat-window { 
    display: none; 
  }
  .chat-window.mobile-visible { display: flex; }
  
  .visitor-feedback { height: calc(100vh - 170px); }
}

.mobile-only { display: none; }
@media (max-width: 768px) { .mobile-only { display: block; } }

.back-to-list {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #64748b;
}


.pulse-chat-item {
  height: 80px;
  background: #f8fafc;
  margin: 10px;
  border-radius: 12px;
  animation: pulse-shimmer 1.5s infinite;
}

@keyframes pulse-shimmer {
  0% { opacity: 0.6; }
  50% { opacity: 1; }
  100% { opacity: 0.6; }
}
</style>
