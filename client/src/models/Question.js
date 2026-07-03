class Question {
  constructor(id, text, options = [], correctAnswerIndex = 0, type = 'multiple_choice') {
    this.id = id;
    this.text = text;
    this.options = options;
    this.correctAnswerIndex = correctAnswerIndex;
    this.type = type;
  }

  getCorrectAnswer() {
    return this.options[this.correctAnswerIndex];
  }
}

export default Question;