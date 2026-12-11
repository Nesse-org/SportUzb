// Tartiblangan "idA_idB" — bir juftlik uchun faqat bitta suhbat bo'lishini kafolatlaydi (Conversation.participantsKey)
export const buildParticipantsKey = (a, b) => [String(a), String(b)].sort().join('_');
