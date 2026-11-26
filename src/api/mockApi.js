/**
 * Server-boundary mock API (SKILL.md §10.5)
 * Keeps accepted answer sequences and hint texts separate from student gameplay UI components.
 * Supports multiple accepted answer sequences (PRD BR-014).
 */

const SERVER_ANSWER_KEYS = {
  'q-1': {
    // Both [A, B, C] and [B, A, C] are mathematically & contextually valid
    acceptedSequences: [
      ['q1-c1', 'q1-c2', 'q1-c3'],
      ['q1-c2', 'q1-c1', 'q1-c3'],
    ],
    hint: "Perhatikan tanda tambah (+). Cari kalimat yang menunjukkan jumlah buku bertambah ('membawa lagi'), lalu akhiri dengan kalimat tanya jumlah seluruhnya.",
  },
  'q-2': {
    acceptedSequences: [['q2-c1', 'q2-c2', 'q2-c3']],
    hint: null,
  },
  'q-3': {
    acceptedSequences: [
      ['q3-c1', 'q3-c2', 'q3-c3'],
      ['q3-c2', 'q3-c1', 'q3-c3'],
    ],
    hint: "Perkalian (×) digunakan untuk kelompok yang sama banyak. Mulai dari jumlah baris meja dan isi setiap baris, lalu akhiri dengan pertanyaan jumlah seluruh kursi.",
  },
  'q-4': {
    acceptedSequences: [['q4-c1', 'q4-c2', 'q4-c3']],
    hint: "Pembagian (÷) berarti membagi benda sama banyak ke beberapa wadah. Mulai dari jumlah jeruk seluruhnya, lalu pembagiannya ke 4 keranjang.",
  },
  'q-5': {
    acceptedSequences: [
      ['q5-c1', 'q5-c2', 'q5-c3', 'q5-c4'],
      ['q5-c2', 'q5-c1', 'q5-c3', 'q5-c4'],
    ],
    hint: "Langkah pertama adalah perkalian (5 kotak × 4 kue), lalu langkah kedua bertambah 3 kue dari bonus penjual. Akhiri dengan pertanyaan jumlah seluruh kue.",
  },
};

export function registerCustomAnswerKey(questionId, acceptedSequences, hint) {
  SERVER_ANSWER_KEYS[questionId] = {
    acceptedSequences,
    hint: hint || null,
  };
}

export function getTeacherAnswerKey(questionId) {
  return SERVER_ANSWER_KEYS[questionId] || { acceptedSequences: [], hint: null };
}

export async function submitAttemptApi({ questionId, submittedCardIds, attemptCount, alreadyCompleted, customKey }) {
  // Simulate realistic short network latency
  await new Promise((resolve) => setTimeout(resolve, 260));

  const record = customKey || SERVER_ANSWER_KEYS[questionId];
  if (!record) {
    return { isCorrect: false, scoreAwarded: 0, hintAvailable: false, isReplay: alreadyCompleted };
  }

  const isCorrect = record.acceptedSequences.some(
    (seq) =>
      seq.length === submittedCardIds.length &&
      seq.every((cardId, idx) => cardId === submittedCardIds[idx])
  );

  if (!isCorrect) {
    return {
      isCorrect: false,
      scoreAwarded: 0,
      hintAvailable: Boolean(record.hint),
      isReplay: alreadyCompleted,
    };
  }

  // Scoring per PRD §12: 100 / 80 / 60 / 40 on first completion; 0 on replay (best score preserved)
  let scoreAwarded = 0;
  if (!alreadyCompleted) {
    if (attemptCount <= 1) scoreAwarded = 100;
    else if (attemptCount === 2) scoreAwarded = 80;
    else if (attemptCount === 3) scoreAwarded = 60;
    else scoreAwarded = 40;
  }

  return {
    isCorrect: true,
    scoreAwarded,
    hintAvailable: Boolean(record.hint),
    isReplay: alreadyCompleted,
  };
}

export async function requestHintApi({ questionId, customKey }) {
  await new Promise((resolve) => setTimeout(resolve, 180));
  const record = customKey || SERVER_ANSWER_KEYS[questionId];
  return {
    hint: record?.hint || null,
  };
}
