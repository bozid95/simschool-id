import type { CbtQuestionType, Prisma } from '../../src/generated/prisma/client.js';

export interface DemoQuestionSpec {
  type: CbtQuestionType;
  prompt: string;
  content: Prisma.InputJsonObject;
  answerKey: Prisma.InputJsonObject;
  points: number;
}

export function buildEnglishDemoQuestions(media: {
  noticeId: string;
  optIds: [string, string, string, string];
  audioId: string;
}): DemoQuestionSpec[] {
  return [
    // 1–10: SINGLE (PG) — #1 Prompt Image, #2 Option Images
    {
      type: 'SINGLE',
      prompt:
        'Look at the school library notice image below. Where would you most likely find this notice posted?',
      content: {
        options: [
          'In the school canteen',
          'In the school library',
          'In the parking lot',
          'In the sports hall',
        ],
        media: { promptImageId: media.noticeId },
      },
      answerKey: { correct: 1 },
      points: 4,
    },
    {
      type: 'SINGLE',
      prompt:
        'Look at the four sign cards below. Which sign best represents "Keep Quiet / Silence Please" in an exam room?',
      content: {
        options: [
          'No Entry / Stop',
          'Keep Quiet (Blue)',
          'Recycle Area (Green)',
          'Parking Zone (Amber)',
        ],
        media: { optionImageIds: media.optIds },
      },
      answerKey: { correct: 1 },
      points: 4,
    },
    {
      type: 'SINGLE',
      prompt: 'She ___ to school by bicycle every morning.',
      content: { options: ['go', 'goes', 'going', 'gone'] },
      answerKey: { correct: 1 },
      points: 4,
    },
    {
      type: 'SINGLE',
      prompt: 'What is the opposite (antonym) of the word "generous"?',
      content: { options: ['Kind', 'Selfish', 'Helpful', 'Honest'] },
      answerKey: { correct: 1 },
      points: 4,
    },
    {
      type: 'SINGLE',
      prompt: 'If it rains tomorrow, we ___ the outdoor match.',
      content: { options: ['cancel', 'will cancel', 'cancelled', 'cancelling'] },
      answerKey: { correct: 1 },
      points: 4,
    },
    {
      type: 'SINGLE',
      prompt: 'Choose the correct passive voice of: "The students cleaned the classroom."',
      content: {
        options: [
          'The classroom is cleaned by the students.',
          'The classroom was cleaned by the students.',
          'The classroom were cleaned by the students.',
          'The classroom has cleaned by the students.',
        ],
      },
      answerKey: { correct: 1 },
      points: 4,
    },
    {
      type: 'SINGLE',
      prompt: 'Raka has lived in Semarang ___ 2019.',
      content: { options: ['for', 'since', 'during', 'from'] },
      answerKey: { correct: 1 },
      points: 4,
    },
    {
      type: 'SINGLE',
      prompt: '"Could you please pass me the dictionary?" This sentence expresses ...',
      content: { options: ['A polite request', 'An apology', 'A prohibition', 'A complaint'] },
      answerKey: { correct: 0 },
      points: 4,
    },
    {
      type: 'SINGLE',
      prompt: 'Which sentence uses the Present Continuous Tense correctly?',
      content: {
        options: [
          'They are studying for the English test right now.',
          'They studying for the English test right now.',
          'They is studying for the English test right now.',
          'They are study for the English test right now.',
        ],
      },
      answerKey: { correct: 0 },
      points: 4,
    },
    {
      type: 'SINGLE',
      prompt: 'Mount Semeru is the ___ mountain on the island of Java.',
      content: { options: ['high', 'higher', 'highest', 'most high'] },
      answerKey: { correct: 2 },
      points: 4,
    },

    // 11–14: MULTIPLE (PG Kompleks) — #11 Listening Audio WAV (max 2 plays)
    {
      type: 'MULTIPLE',
      prompt:
        '[Listening Section] Play the audio clip below (maximum 2 plays). Select ALL sentences that use the Simple Past Tense correctly!',
      content: {
        options: [
          'She visited her grandmother in Bandung last weekend.',
          'They goes to the library every Monday morning.',
          'We finished the English project before the deadline.',
          'I watched a documentary about renewable energy yesterday.',
        ],
        media: { audioId: media.audioId, audioMaxPlays: 2 },
      },
      answerKey: { correct: [0, 2, 3] },
      points: 4,
    },
    {
      type: 'MULTIPLE',
      prompt: 'Select ALL words that belong to the category of "Adjectives" (kata sifat):',
      content: { options: ['Reliable', 'Quickly', 'Creative', 'Diligent'] },
      answerKey: { correct: [0, 2, 3] },
      points: 4,
    },
    {
      type: 'MULTIPLE',
      prompt:
        'Which expressions are suitable for greeting someone formally? Select ALL correct answers.',
      content: {
        options: [
          'Good morning, Sir.',
          'How do you do?',
          'Yo, what is up?',
          "Good afternoon, Ma'am.",
        ],
      },
      answerKey: { correct: [0, 1, 3] },
      points: 4,
    },
    {
      type: 'MULTIPLE',
      prompt: 'Select ALL irregular verbs whose past tense does NOT end in "-ed":',
      content: { options: ['Write', 'Walk', 'Speak', 'Take'] },
      answerKey: { correct: [0, 2, 3] },
      points: 4,
    },

    // 15–18: TRUE_FALSE (Benar/Salah)
    {
      type: 'TRUE_FALSE',
      prompt: 'Read each English grammar statement below and decide whether it is TRUE or FALSE!',
      content: {
        statements: [
          '"Children" is the correct irregular plural form of "child".',
          '"She don\'t like coffee" is grammatically correct in standard English.',
          'An adjective is used to describe or modify a noun.',
          'The past participle of "write" is "wrote".',
        ],
      },
      answerKey: { truth: [true, false, true, false] },
      points: 4,
    },
    {
      type: 'TRUE_FALSE',
      prompt:
        'Decide whether each statement about English punctuation & capitalization is TRUE or FALSE!',
      content: {
        statements: [
          'Days of the week (Monday, Tuesday) are always capitalized in English.',
          'A question mark (?) is placed at the end of an imperative command.',
          'The pronoun "I" is always written with a capital letter.',
        ],
      },
      answerKey: { truth: [true, false, true] },
      points: 4,
    },
    {
      type: 'TRUE_FALSE',
      prompt: 'Evaluate these statements about reading comprehension & text genres (TRUE / FALSE):',
      content: {
        statements: [
          'A procedure text explains step-by-step instructions to make or do something.',
          'A narrative text always uses only future tense.',
          'A descriptive text focuses on describing a specific person, place, or thing.',
        ],
      },
      answerKey: { truth: [true, false, true] },
      points: 4,
    },
    {
      type: 'TRUE_FALSE',
      prompt: 'Check the accuracy of these English modal verb rules (TRUE / FALSE):',
      content: {
        statements: [
          '"Must" expresses strong obligation or necessity.',
          '"Should" is commonly used to give advice or recommendations.',
          'Modal verbs are always followed by a verb ending in "-ing".',
        ],
      },
      answerKey: { truth: [true, true, false] },
      points: 4,
    },

    // 19–21: MATCHING (Menjodohkan)
    {
      type: 'MATCHING',
      prompt: 'Match each English word on the left with its closest synonym on the right!',
      content: {
        premises: ['Enormous', 'Rapid', 'Polite', 'Ancient'],
        responses: ['Huge', 'Fast', 'Courteous', 'Very old'],
      },
      answerKey: { pairs: [0, 1, 2, 3] },
      points: 4,
    },
    {
      type: 'MATCHING',
      prompt: 'Match each base verb (V1) with its correct simple past form (V2)!',
      content: {
        premises: ['Buy', 'Teach', 'Bring', 'Think'],
        responses: ['Bought', 'Taught', 'Brought', 'Thought'],
      },
      answerKey: { pairs: [0, 1, 2, 3] },
      points: 4,
    },
    {
      type: 'MATCHING',
      prompt: 'Match each school place with its main activity!',
      content: {
        premises: ['Library', 'Laboratory', 'Canteen'],
        responses: ['Borrowing books', 'Doing science experiments', 'Having lunch'],
      },
      answerKey: { pairs: [0, 1, 2] },
      points: 4,
    },

    // 22–23: SHORT (Isian Singkat)
    {
      type: 'SHORT',
      prompt:
        'Complete the sentence with the correct past tense of "go": Yesterday, Rani ___ to the museum with her classmates.',
      content: {},
      answerKey: { accepted: ['went'] },
      points: 4,
    },
    {
      type: 'SHORT',
      prompt: 'Write the plural form of the word "mouse" in English: ___',
      content: {},
      answerKey: { accepted: ['mice'] },
      points: 4,
    },

    // 24–25: ESSAY (Uraian)
    {
      type: 'ESSAY',
      prompt:
        'Write a short paragraph (3–4 sentences) in English explaining why learning English is useful for students today.',
      content: {},
      answerKey: {
        rubric:
          'Clear 3–4 sentences in English mentioning at least 2 benefits (global communication, technology/study resources, career opportunities).',
      },
      points: 4,
    },
    {
      type: 'ESSAY',
      prompt:
        'Describe your favorite school activity or extracurricular in 3–4 English sentences and explain why you enjoy it.',
      content: {},
      answerKey: {
        rubric:
          'Coherent 3–4 sentences in English naming a specific activity and giving at least 1 clear reason.',
      },
      points: 4,
    },
  ];
}
