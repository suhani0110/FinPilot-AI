import { useEffect, useMemo, useRef, useState } from 'react';
import { FiSend, FiUser, FiZap } from 'react-icons/fi';
import toast from 'react-hot-toast';

import SectionNav from '../../components/layout/SectionNav';
import { chatWithAI } from '../../services/aiService';

const STORAGE_KEY = 'finpilot-ai-chat-history';

const suggestedPrompts = [
  'How can I save more money?',
  'Analyze my spending.',
  'Give me budgeting tips.',
  'Help me reduce expenses.',
  'Explain my financial health.',
];

function getTimestampLabel(date = new Date()) {
  return date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function createAssistantMessage(content, timestamp = new Date().toISOString()) {
  return {
    id: crypto.randomUUID(),
    role: 'assistant',
    content,
    timestamp,
  };
}

function createUserMessage(content, timestamp = new Date().toISOString()) {
  return {
    id: crypto.randomUUID(),
    role: 'user',
    content,
    timestamp,
  };
}

function AIPage() {
  const [messages, setMessages] = useState(() => {
    if (typeof window === 'undefined') {
      return [
        createAssistantMessage(
          'Hello, I am your AI Financial Assistant. Ask me about budgeting, spending habits, saving goals, or financial planning.'
        ),
      ];
    }

    try {
      const storedHistory = sessionStorage.getItem(STORAGE_KEY);
      if (storedHistory) {
        const parsedHistory = JSON.parse(storedHistory);
        if (Array.isArray(parsedHistory) && parsedHistory.length) {
          return parsedHistory;
        }
      }
    } catch {
      // Fall back to the default welcome message if session storage is unavailable.
    }

    return [
      createAssistantMessage(
        'Hello, I am your AI Financial Assistant. Ask me about budgeting, spending habits, saving goals, or financial planning.'
      ),
    ];
  });
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage failures and keep the session working.
    }
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  const formatMessageTime = (timestamp) => {
    if (!timestamp) {
      return getTimestampLabel();
    }

    return getTimestampLabel(new Date(timestamp));
  };

  const sendMessage = async (messageText) => {
    const trimmedMessage = messageText.trim();

    if (!trimmedMessage || loading) {
      return;
    }

    const userMessage = createUserMessage(trimmedMessage);
    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setInputValue('');
    setError('');
    setLoading(true);

    try {
      const response = await chatWithAI(trimmedMessage);
      const assistantReply = response?.reply?.trim();

      setMessages((currentMessages) => [
        ...currentMessages,
        createAssistantMessage(
          assistantReply || 'I could not generate a response right now. Please try again.',
        ),
      ]);
    } catch (chatError) {
      setError(chatError?.response?.data?.message || 'We could not reach the AI assistant right now.');
      toast.error('AI response failed');
      setMessages((currentMessages) => [
        ...currentMessages,
        createAssistantMessage('I am having trouble responding right now. Please try again in a moment.'),
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await sendMessage(inputValue);
  };

  const conversationMessages = useMemo(() => messages, [messages]);
  const clearChat = () => {
  const welcomeMessage = createAssistantMessage(
    'Hello, I am your AI Financial Assistant. Ask me about budgeting, spending habits, saving goals, or financial planning.'
  );

  setMessages([welcomeMessage]);
  sessionStorage.removeItem(STORAGE_KEY);
  toast.success('Chat cleared successfully');
};

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <SectionNav />

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.25em] text-emerald-600">FinPilot AI</p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-900">AI Financial Assistant</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Chat about money, spending, saving, budgeting, and your financial goals.
              </p>
            </div>
            <div className="flex items-center gap-3">
  <button
    type="button"
    onClick={clearChat}
    className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
  >
    🗑 Clear Chat
  </button>
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              Session-based conversation
            </div>
          </div>
          </div>

          {error ? (
            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
              {error}
            </div>
          ) : null}

          <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50">
            <div className="h-[62vh] overflow-y-auto p-4 sm:p-6">
              {conversationMessages.length ? (
                <div className="space-y-4">
                  {conversationMessages.map((message) => {
                    const isUser = message.role === 'user';

                    return (
                      <div
                        key={message.id}
                        className={`flex  ${isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-[85%] sm:max-w-[70%]  ${isUser ? 'text-right' : 'text-left'}`}>
                          <div
                            className={`inline-flex items-start gap-3 rounded-3xl px-4 py-3 shadow-sm ${
                              isUser
                                ? 'bg-emerald-600 text-white'
                                : 'border border-slate-200 bg-white text-slate-800'
                            }}`}
                          >
                            {!isUser ? (
                              <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                <FiZap className="h-4 w-4" />
                              </div>
                            ) : null}

                            <div className="min-w-0">
                              <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.content}</p>
                              <p className={`mt-2 text-xs ${isUser ? 'text-emerald-100' : 'text-slate-500'}`}>
                                {formatMessageTime(message.timestamp)}
                              </p>
                            </div>

                            {isUser ? (
                              <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-emerald-500/20 text-white">
                                <FiUser className="h-4 w-4" />
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {loading ? (
                    <div className="flex justify-start">
                      <div className="inline-flex items-center gap-3 rounded-3xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                          <FiZap className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.2s]" />
                            <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.1s]" />
                            <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-emerald-500" />
                          </div>
                          <p className="mt-2 text-xs text-slate-500">AI is typing...</p>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="flex h-full min-h-[420px] flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <FiZap className="h-8 w-8" />
                  </div>
                  <h2 className="mt-4 text-xl font-semibold text-slate-900">Start a financial conversation</h2>
                  <p className="mt-2 max-w-md text-sm text-slate-600">
                    Ask about saving money, budgeting, or understanding your spending patterns.
                  </p>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap gap-3">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  disabled={loading}
                  className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-slate-50 p-3 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label className="sr-only" htmlFor="ai-message-input">
                    Message
                  </label>
                  <textarea
                    id="ai-message-input"
                    value={inputValue}
                    onChange={(event) => setInputValue(event.target.value)}
                    placeholder="Ask your AI financial assistant anything..."
                    rows={3}
                    className="w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !event.shiftKey) {
                        event.preventDefault();
                        handleSubmit(event);
                      }
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !inputValue.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FiSend className="h-4 w-4" />
                  <span>Send</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AIPage;
