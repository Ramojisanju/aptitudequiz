import questions from "./questions.json";

export default [...new Set(questions.map(q => q.topic))];