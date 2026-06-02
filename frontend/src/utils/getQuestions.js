import questions from "../data/questions.json";

export const getQuestionsByTopic = (topicId) => {
  return questions.filter((q) => q.topic === topicId);
};