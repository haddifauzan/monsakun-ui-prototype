/**
 * Server-boundary mock API (SKILL.md §10.5)
 * Keeps accepted answer sequences and hint texts separate from student gameplay UI components.
 * Supports multiple accepted answer sequences (PRD BR-014).
 */

const SERVER_ANSWER_KEYS = {
  // Level 1
  'q-1a': {
    acceptedSequences: [
      ['q1a-c1', 'q1a-c2', 'q1a-c3'],
      ['q1a-c2', 'q1a-c1', 'q1a-c3'],
    ],
    hint: "Perhatikan tanda tambah (+). Cari kalimat yang menunjukkan buku tulis bertambah ('membelikan lagi'), lalu akhiri dengan pertanyaan jumlah buku sekarang.",
  },
  'q-1b': {
    acceptedSequences: [
      ['q1b-c1', 'q1b-c2', 'q1b-c3'],
      ['q1b-c2', 'q1b-c1', 'q1b-c3'],
    ],
    hint: 'Untuk perbandingan (24 − 16 = ?), sebutkan jumlah stiker milik masing-masing anak lalu akhiri dengan pertanyaan selisihnya.',
  },
  'q-1c': {
    acceptedSequences: [
      ['q1c-c1', 'q1c-c2', 'q1c-c3'],
      ['q1c-c2', 'q1c-c1', 'q1c-c3'],
    ],
    hint: 'Cerita penggabungan menggabungkan dua kelompok benda (apel merah dan apel hijau), lalu menanyakan jumlah seluruhnya.',
  },

  // Level 2
  'q-2a': {
    acceptedSequences: [['q2a-c1', 'q2a-c2', 'q2a-c3']],
    hint: 'Perhatikan tanda ? berada di tengah penjumlahan (15 + ? = 27). Mulai dari jumlah awal (15), lalu penambahan hingga total 27, dan tanyakan jumlah yang ditambahkan.',
  },
  'q-2b': {
    acceptedSequences: [['q2b-c1', 'q2b-c2', 'q2b-c3']],
    hint: null,
  },
  'q-2c': {
    acceptedSequences: [['q2c-c1', 'q2c-c2', 'q2c-c3']],
    hint: 'Cari kalimat yang menyebutkan 19 halaman awal, total 34 halaman setelah ditambah, lalu pertanyaan berapa halaman yang ditambahkan.',
  },

  // Level 3
  'q-3a': {
    acceptedSequences: [['q3a-c1', 'q3a-c2', 'q3a-c3']],
    hint: 'Pada 25 − ? = 16, jumlah awal adalah 25 dan sisanya 16. Yang ditanyakan adalah banyak permen yang dibagikan.',
  },
  'q-3b': {
    acceptedSequences: [['q3b-c1', 'q3b-c2', 'q3b-c3']],
    hint: 'Pada perbandingan 32 − ? = 18, diketahui milik Dimas (32) dan selisihnya (18). Yang dicari adalah banyak kartu milik Bagas.',
  },
  'q-3c': {
    acceptedSequences: [['q3c-c1', 'q3c-c2', 'q3c-c3']],
    hint: 'Mulai dari 40 lembar awal, lalu beberapa lembar dipakai hingga tersisa 22 lembar, dan tanyakan berapa lembar yang dipakai.',
  },

  // Level 4
  'q-4a': {
    acceptedSequences: [['q4a-c1', 'q4a-c2', 'q4a-c3']],
    hint: 'Meskipun rumusnya 27 − 15 = ?, tipe cerita yang diminta adalah PENAMBAHAN (15 + ? = 27). Hindari kartu cerita pengurangan/dipinjam!',
  },
  'q-4b': {
    acceptedSequences: [['q4b-c1', 'q4b-c2', 'q4b-c3']],
    hint: 'Pilih kartu yang bercerita tentang menambahkan kue hingga totalnya 35 (19 + ? = 35), bukan cerita kue yang dimakan.',
  },
  'q-4c': {
    acceptedSequences: [['q4c-c1', 'q4c-c2', 'q4c-c3']],
    hint: 'Susun cerita penggabungan bunga mawar (24) dan melati yang jumlah totalnya 42, lalu tanyakan banyak bunga melati.',
  },

  // Level 5
  'q-5a': {
    acceptedSequences: [['q5a-c1', 'q5a-c2', 'q5a-c3']],
    hint: 'Meskipun rumusnya 16 + 9 = ?, tipe cerita yang diminta adalah PENGURANGAN (? − 9 = 16). Cari cerita yang menanyakan jumlah kue mula-mula sebelum dimakan!',
  },
  'q-5b': {
    acceptedSequences: [['q5b-c1', 'q5b-c2', 'q5b-c3']],
    hint: 'Susun cerita perbandingan yang menyatakan pensil Alya (21) lebih sedikit 14 buah dari Nadia, sehingga untuk mencari milik Nadia digunakan 21 + 14.',
  },
  'q-5c': {
    acceptedSequences: [['q5c-c1', 'q5c-c2', 'q5c-c3']],
    hint: 'Cari cerita tentang mangga mula-mula yang dibagikan 11 buah hingga tersisa 18 buah (? − 11 = 18).',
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
