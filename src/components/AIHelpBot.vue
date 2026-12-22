<script setup>
import { ref } from 'vue'
import { sendMessage } from '@/services/aiService'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

const props = defineProps({
  moves: {
    type: Array,
    required: true,
  },
})

const messages = ref([
  {
    role: 'assistant',
    content: 'Ask a question about the rules or fairness.',
  },
])

const input = ref('')
const isLoading = ref(false)
const error = ref('')

async function handleSend() {
  const message = input.value.trim()

  if (!message || isLoading.value) return

  messages.value.push({
    role: 'user',
    content: message,
  })

  input.value = ''
  error.value = ''
  isLoading.value = true

  try {
    const reply = await sendMessage(message, props.moves)

    messages.value.push({
      role: 'assistant',
      content: reply,
    })
  } catch (err) {
    error.value = err.message || 'Something went wrong. Please try again.'
  } finally {
    isLoading.value = false
  }
}

function renderMarkdown(content) {
  const html = marked.parse(content)
  return DOMPurify.sanitize(html)
}
</script>

<template>
  <section class="border-t border-[#343740] pt-5">
    <h2 class="mb-3 text-sm font-semibold text-[#F1F1F2]">Help</h2>

    <div class="mb-3 flex max-h-64 min-h-24 flex-col gap-2 overflow-y-auto">
      <div
        v-for="(message, index) in messages"
        :key="index"
        class="max-w-[80%] rounded-md px-3 py-2 text-sm leading-relaxed"
        :class="
          message.role === 'user'
            ? 'ml-auto bg-[#8175F5] text-white'
            : 'mr-auto bg-[#22252D] text-[#F1F1F2]'
        "
      >
        <div class="markdown-content" v-html="renderMarkdown(message.content)"></div>
      </div>

      <div
        v-if="isLoading"
        class="mr-auto rounded-md bg-[#22252D] px-3 py-2 text-sm text-[#969BA6]"
      >
        Thinking...
      </div>
    </div>

    <p v-if="error" class="mb-3 text-sm text-red-400">
      {{ error }}
    </p>

    <form class="flex gap-2" @submit.prevent="handleSend">
      <input
        v-model="input"
        type="text"
        maxlength="1000"
        placeholder="Ask something..."
        :disabled="isLoading"
        class="min-w-0 flex-1 rounded-md border border-[#343740] bg-[#22252D] px-3 py-2.5 text-sm text-[#F1F1F2] outline-none placeholder:text-[#777D89] focus:border-[#8175F5] disabled:opacity-50"
      />
      <button
        type="submit"
        :disabled="!input.trim() || isLoading"
        class="rounded-md bg-[#8175F5] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#7165E5] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Send
      </button>
    </form>
  </section>
</template>

<style scoped>
.markdown-content {
  overflow-wrap: anywhere;
}

.markdown-content :deep(p) {
  margin: 0 0 0.5rem;
}

.markdown-content :deep(p:last-child) {
  margin-bottom: 0;
}

/* .markdown-content :deep(ul),
.markdown-content :deep(ol) {
  margin: 0.5rem 0;
  padding-left: 1.5rem;
}

.markdown-content :deep(li) {
  margin: 0.25rem 0;
} */
</style>
