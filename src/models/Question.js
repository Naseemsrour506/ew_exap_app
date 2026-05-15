class Question {
  constructor(id, text, options = [], correctAnswerIndex = 0) {
    this.id = id;
    this.text = text;
    this.options = options;
    this.correctAnswerIndex = correctAnswerIndex;
  }

  getCorrectAnswer() {
    return this.options[this.correctAnswerIndex];
  }
}

export default Question;