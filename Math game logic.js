import { Component, Type } from '@wonderlandengine/api';

export class MathGame extends Component {
    static TypeName = 'math-game';

    static Properties = {
        questionPanel: { type: Type.Object },

        answer1Button: { type: Type.Object },
        answer2Button: { type: Type.Object },
        answer3Button: { type: Type.Object },
        answer4Button: { type: Type.Object },

        // Add text objects directly as properties for more reliable access
        answer1Text: { type: Type.Object },
        answer2Text: { type: Type.Object },
        answer3Text: { type: Type.Object },
        answer4Text: { type: Type.Object },

        scoreText: { type: Type.Object },
        healthText: { type: Type.Object },
        timerText: { type: Type.Object },
        gameOverPanel: { type: Type.Object },
        monsterObject: { type: Type.Object },
        
        // Timer settings
        timePerQuestion: { type: Type.Float, default: 15.0 },
        enableTimer: { type: Type.Bool, default: true },
        
        // Menu system
        menuObject: { type: Type.Object }
    };

    start() {
        this.score = 0;
        this.health = 3;
        this.processingAnswer = false;
        this.consecutiveCorrect = 0; // Track consecutive correct answers
        this.questionsToWin = 10; // Need 10 correct answers to win
        this.timeRemaining = this.timePerQuestion;
        this.timerActive = false;
        this.gameStarted = false;

        // Array of available operations
        this.operations = ['+', '-', '*', '/'];

        // Get menu system
        this.menu = this.menuObject ? this.menuObject.getComponent('game-menu') : null;

        // Get timer text component
        this.timerTextComp = this.timerText ? this.timerText.getComponent('text') : null;
        if (!this.timerTextComp && this.enableTimer) {
            console.warn('MathGame: Timer text not assigned but timer is enabled');
        }

        // Get monster behavior component with better error handling
        if (this.monsterObject) {
            this.monster = this.monsterObject.getComponent('monster-behavior');
            if (this.monster) {
                console.log('MathGame: Monster component found successfully!');
            } else {
                console.error('MathGame: Monster object exists but no monster-behavior component found!');
                console.log('MathGame: Available components on monster:',
                    this.monsterObject.getComponents().map(c => c.type));
            }
        } else {
            console.error('MathGame: Monster object not assigned in properties!');
        }

        // Get references to button handlers
        this.buttonHandlers = [
            this.answer1Button.getComponent('answer-button-handler'),
            this.answer2Button.getComponent('answer-button-handler'),
            this.answer3Button.getComponent('answer-button-handler'),
            this.answer4Button.getComponent('answer-button-handler')
        ];

        // Get text components directly
        this.answerTextComponents = [
            this.answer1Text ? this.answer1Text.getComponent('text') : null,
            this.answer2Text ? this.answer2Text.getComponent('text') : null,
            this.answer3Text ? this.answer3Text.getComponent('text') : null,
            this.answer4Text ? this.answer4Text.getComponent('text') : null
        ];

        // Debug: Check if everything is connected
        console.log('Button handlers:', this.buttonHandlers);
        console.log('Text components:', this.answerTextComponents);

        this.updateHUD();
        // Don't start game automatically - wait for menu
    }

    update(dt) {
        // Update timer if active
        if (this.timerActive && this.enableTimer) {
            this.timeRemaining -= dt;
            
            // Update timer display
            if (this.timerTextComp) {
                const timeLeft = Math.max(0, Math.ceil(this.timeRemaining));
                this.timerTextComp.text = `Time: ${timeLeft}s`;
            }
            
            // Time's up!
            if (this.timeRemaining <= 0) {
                console.log('Time is up!');
                this.timeUp();
            }
        }
    }

    timeUp() {
        if (this.processingAnswer) return;
        
        this.timerActive = false;
        this.processingAnswer = true;
        
        console.log('Timer expired - treating as wrong answer');
        
        // Treat timeout as wrong answer
        this.health--;
        this.consecutiveCorrect = 0;
        
        // Monster attacks
        if (this.monster) {
            const pos = this.object.getPositionWorld();
            this.monster.attack(pos);
        }
        
        // Update HUD
        this.updateHUD();
        
        // Check for game over
        if (this.health <= 0) {
            this.gameOver();
        } else {
            // Next question
            setTimeout(() => this.nextQuestion(), 500);
        }
    }

    updateHUD() {
        const scoreTextComp = this.scoreText.getComponent('text');
        const healthTextComp = this.healthText.getComponent('text');
        
        if (scoreTextComp) {
            scoreTextComp.text = `Score: ${this.score}/${this.questionsToWin}`;
        }
        if (healthTextComp) {
            healthTextComp.text = "Health: " + this.health;
        }
        
        // Update timer display
        if (this.timerTextComp && this.enableTimer) {
            const timeLeft = Math.max(0, Math.ceil(this.timeRemaining));
            this.timerTextComp.text = `Time: ${timeLeft}s`;
        }
    }

    generateQuestion() {
        // Randomly select an operation
        const operation = this.operations[Math.floor(Math.random() * this.operations.length)];
        
        let a, b, correctAnswer, questionText;

        switch(operation) {
            case '+':
                // Addition: 0-20 + 0-20
                a = Math.floor(Math.random() * 21);
                b = Math.floor(Math.random() * 21);
                correctAnswer = a + b;
                questionText = `${a} + ${b} = ?`;
                break;

            case '-':
                // Subtraction: make sure result is not negative
                a = Math.floor(Math.random() * 21) + 5; // 5-25
                b = Math.floor(Math.random() * a); // 0 to a
                correctAnswer = a - b;
                questionText = `${a} - ${b} = ?`;
                break;

            case '*':
                // Multiplication: 1-10 * 1-10
                a = Math.floor(Math.random() * 10) + 1;
                b = Math.floor(Math.random() * 10) + 1;
                correctAnswer = a * b;
                questionText = `${a} × ${b} = ?`;
                break;

            case '/':
                // Division: ensure whole number result
                b = Math.floor(Math.random() * 10) + 1; // 1-10
                correctAnswer = Math.floor(Math.random() * 10) + 1; // 1-10
                a = b * correctAnswer; // This ensures a/b = correctAnswer exactly
                questionText = `${a} ÷ ${b} = ?`;
                break;
        }

        return { a, b, operation, correctAnswer, questionText };
    }

    nextQuestion() {
        this.processingAnswer = false;

        // Reset and start timer
        if (this.enableTimer) {
            this.timeRemaining = this.timePerQuestion;
            this.timerActive = true;
        }

        // Generate random math question with random operation
        const question = this.generateQuestion();
        this.correctAnswer = question.correctAnswer;

        // Display the question
        const questionTextComp = this.questionPanel.getComponent('text');
        if (questionTextComp) {
            questionTextComp.text = question.questionText;
        }

        // Generate answer options (wrong answers)
        let answers = [this.correctAnswer];
        
        // Generate 3 unique wrong answers
        const wrongAnswers = new Set();
        while (wrongAnswers.size < 3) {
            let wrongAnswer;
            const rand = Math.random();
            
            if (rand < 0.3) {
                // Close answer (off by 1-3)
                wrongAnswer = this.correctAnswer + (Math.floor(Math.random() * 6) - 3);
            } else if (rand < 0.6) {
                // Medium distance (off by 5-10)
                wrongAnswer = this.correctAnswer + (Math.floor(Math.random() * 10) - 5);
            } else {
                // Random plausible answer
                wrongAnswer = Math.floor(Math.random() * (this.correctAnswer + 20));
            }
            
            // Make sure wrong answer is not the same as correct answer and not negative
            if (wrongAnswer !== this.correctAnswer && wrongAnswer >= 0 && !wrongAnswers.has(wrongAnswer)) {
                wrongAnswers.add(wrongAnswer);
            }
        }
        
        // Add wrong answers to the array
        answers.push(...Array.from(wrongAnswers));

        // Shuffle the answers
        answers.sort(() => Math.random() - 0.5);
        this.answerValues = answers;

        console.log('Generated question:', question.questionText);
        console.log('Correct answer:', this.correctAnswer);
        console.log('Answer options:', this.answerValues);

        // Update button text directly
        for (let i = 0; i < this.answerTextComponents.length; i++) {
            if (this.answerTextComponents[i]) {
                this.answerTextComponents[i].text = this.answerValues[i].toString();
                console.log(`Button ${i+1} text set to:`, this.answerValues[i]);
            } else {
                console.error(`Answer text component ${i+1} not found!`);
            }
        }
    }

    checkAnswer(index) {
        if (this.processingAnswer) return;
        this.processingAnswer = true;
        
        // Stop timer
        this.timerActive = false;

        const selected = this.answerValues[index];
        console.log(`Clicked button ${index+1}, selected answer: ${selected}, correct: ${this.correctAnswer}`);

        if (selected === this.correctAnswer) {
            // Correct answer: increase score
            this.score++;
            this.consecutiveCorrect++;
            console.log('Correct! Score is now:', this.score);
            
            // Update HUD first
            this.updateHUD();
            
            // Monster animation
            if (this.monster) {
                console.log('MathGame: Calling monster.defeat()');
                this.monster.defeat();
            } else {
                console.error('MathGame: Cannot call defeat - monster is null!');
            }

            // Check if player wins (reached target score)
            if (this.score >= this.questionsToWin) {
                setTimeout(() => this.monsterDefeated(), 500);
                return; // Don't continue to next question
            }
        } else {
            // Wrong answer: decrease health
            this.health--;
            this.consecutiveCorrect = 0; // Reset consecutive correct count
            console.log('Wrong! Health is now:', this.health);
            
            if (this.monster) {
                console.log('MathGame: Calling monster.attack()');
                const pos = this.object.getPositionWorld();
                this.monster.attack(pos);
            } else {
                console.error('MathGame: Cannot call attack - monster is null!');
            }
        }

        // Update the HUD
        this.updateHUD();

        // Check for game over
        if (this.health <= 0) {
            this.gameOver();
        } else {
            // Wait a bit before showing next question
            setTimeout(() => this.nextQuestion(), 300);
        }
    }

    gameOver() {
        // Stop timer
        this.timerActive = false;
        
        // Show game over panel
        if (this.gameOverPanel) {
            this.gameOverPanel.active = true;
        }
        
        const gameOverTextComp = this.gameOverPanel.getComponent('text');
        if (gameOverTextComp) {
            gameOverTextComp.text = `GAME OVER\nFinal Score: ${this.score}/${this.questionsToWin}\n\nReturning to menu...`;
        }
        
        // Clear question
        const questionTextComp = this.questionPanel.getComponent('text');
        if (questionTextComp) {
            questionTextComp.text = "";
        }
        
        // Clear timer
        if (this.timerTextComp) {
            this.timerTextComp.text = "";
        }
        
        // Clear button texts
        for (let i = 0; i < this.answerTextComponents.length; i++) {
            if (this.answerTextComponents[i]) {
                this.answerTextComponents[i].text = "";
            }
        }
        
        // Return to menu after 3 seconds
        setTimeout(() => {
            if (this.menu) {
                this.menu.returnToMainMenu();
            }
        }, 3000);
    }

    monsterDefeated() {
        // Stop timer
        this.timerActive = false;
        
        // Show game over panel
        if (this.gameOverPanel) {
            this.gameOverPanel.active = true;
        }
        
        const gameOverTextComp = this.gameOverPanel.getComponent('text');
        if (gameOverTextComp) {
            gameOverTextComp.text = `YOU WIN!\nMonster Defeated!\nFinal Score: ${this.score}/${this.questionsToWin}\n\nReturning to menu...`;
        }
        
        // Clear question
        const questionTextComp = this.questionPanel.getComponent('text');
        if (questionTextComp) {
            questionTextComp.text = "";
        }
        
        // Clear timer
        if (this.timerTextComp) {
            this.timerTextComp.text = "";
        }
        
        // Clear button texts
        for (let i = 0; i < this.answerTextComponents.length; i++) {
            if (this.answerTextComponents[i]) {
                this.answerTextComponents[i].text = "";
            }
        }

        console.log('Monster defeated! Player wins with score:', this.score);
        
        // Return to menu after 3 seconds
        setTimeout(() => {
            if (this.menu) {
                this.menu.returnToMainMenu();
            }
        }, 3000);
    }
}

