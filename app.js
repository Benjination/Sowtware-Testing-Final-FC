// Flashcard Application Logic
class FlashcardApp {
    constructor(questions) {
        this.questions = questions;
        this.currentIndex = 0;
        this.isFlipped = false;
        this.init();
    }

    init() {
        this.renderCard();
        this.attachEventListeners();
        this.updateProgress();
    }

    attachEventListeners() {
        const card = document.getElementById('flashcard');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');

        card.addEventListener('click', () => this.flipCard());
        prevBtn.addEventListener('click', () => this.previousCard());
        nextBtn.addEventListener('click', () => this.nextCard());

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.previousCard();
            if (e.key === 'ArrowRight') this.nextCard();
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                this.flipCard();
            }
        });
    }

    renderCard() {
        const card = document.getElementById('flashcard');
        const question = this.questions[this.currentIndex];
        
        const frontHTML = `
            <div class="card-content">
                <div class="question-number">Question ${this.currentIndex + 1} of ${this.questions.length}</div>
                <div class="question-text">${question.question}</div>
                <div class="choices">
                    <div class="choice">A) ${question.choices.A}</div>
                    <div class="choice">B) ${question.choices.B}</div>
                    <div class="choice">C) ${question.choices.C}</div>
                    <div class="choice">D) ${question.choices.D}</div>
                </div>
                <div class="flip-hint">Click to reveal answer</div>
            </div>
        `;

        const backHTML = `
            <div class="card-content">
                <div class="question-number">Question ${this.currentIndex + 1} of ${this.questions.length}</div>
                <div class="answer-section">
                    <div class="correct-answer">✓ Correct Answer: ${question.answer}</div>
                    <div class="answer-text">${question.choices[question.answer]}</div>
                    <div class="explanation">
                        <strong>Explanation:</strong><br>
                        ${question.explanation}
                    </div>
                </div>
                <div class="flip-hint">Click to see question</div>
            </div>
        `;

        card.innerHTML = `
            <div class="card-inner ${this.isFlipped ? 'flipped' : ''}">
                <div class="card-front">${frontHTML}</div>
                <div class="card-back">${backHTML}</div>
            </div>
        `;
    }

    flipCard() {
        this.isFlipped = !this.isFlipped;
        const cardInner = document.querySelector('.card-inner');
        cardInner.classList.toggle('flipped');
    }

    nextCard() {
        if (this.currentIndex < this.questions.length - 1) {
            this.currentIndex++;
            this.isFlipped = false;
            this.renderCard();
            this.updateProgress();
        }
    }

    previousCard() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.isFlipped = false;
            this.renderCard();
            this.updateProgress();
        }
    }

    updateProgress() {
        const progress = ((this.currentIndex + 1) / this.questions.length) * 100;
        document.getElementById('progressBar').style.width = `${progress}%`;
        
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        prevBtn.disabled = this.currentIndex === 0;
        nextBtn.disabled = this.currentIndex === this.questions.length - 1;
    }
}

// Parse questions from text format
function parseQuestionsFromText(text) {
    const questions = [];
    const questionBlocks = text.split(/Q\d+\.\s+/g).slice(1);
    
    questionBlocks.forEach((block) => {
        const lines = block.trim().split('\n');
        const questionText = lines[0].trim();
        
        const choices = {};
        let answer = '';
        let explanation = '';
        let inExplanation = false;
        
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            
            if (line.match(/^[ABCD]\)/)) {
                const choice = line[0];
                const text = line.substring(2).trim();
                choices[choice] = text;
            } else if (line.startsWith('Answer:')) {
                answer = line.split(':')[1].trim();
            } else if (line.startsWith('Explanation:')) {
                inExplanation = true;
                explanation = line.substring(12).trim();
            } else if (inExplanation && line) {
                explanation += ' ' + line;
            }
        }
        
        if (questionText && Object.keys(choices).length === 4 && answer) {
            questions.push({
                question: questionText,
                choices: choices,
                answer: answer,
                explanation: explanation
            });
        }
    });
    
    return questions;
}

// Initialize app when questions are loaded
function initializeFlashcards(questionsText) {
    const questions = parseQuestionsFromText(questionsText);
    new FlashcardApp(questions);
}
