import { Component, Type } from '@wonderlandengine/api';

/**
 * Game Menu System
 *
 * Handles start menu, difficulty selection, and game state
 */
export class GameMenu extends Component {
    static TypeName = 'game-menu';
    
    static Properties = {
        // Menu panels
        mainMenuPanel: { type: Type.Object },
        difficultyPanel: { type: Type.Object },
        gamePanel: { type: Type.Object },
        pausePanel: { type: Type.Object },
        
        // Main menu buttons
        startButton: { type: Type.Object },
        exitButton: { type: Type.Object },
        
        // Difficulty buttons
        easyButton: { type: Type.Object },
        mediumButton: { type: Type.Object },
        hardButton: { type: Type.Object },
        backButton: { type: Type.Object },
        
        // In-game buttons
        pauseButton: { type: Type.Object },
        resumeButton: { type: Type.Object },
        quitButton: { type: Type.Object },
        
        // Text displays
        menuTitleText: { type: Type.Object },
        difficultyTitleText: { type: Type.Object },
        
        // Reference to math game component
        mathGameObject: { type: Type.Object }
    };

    start() {
        console.log('GameMenu: Starting');
        
        // Get math game component
        this.mathGame = this.mathGameObject ?
            this.mathGameObject.getComponent('math-game') : null;
        
        if (!this.mathGame) {
            console.error('GameMenu: Math game component not found!');
        }
        
        // Track if start button was clicked
        this.hasClickedStart = false;
        
        // Setup button handlers
        this.setupButtons();
        
        // IMPORTANT: Set initial visibility state
        // Make sure game panel and pause stuff are hidden at start
        if (this.gamePanel) {
            this.gamePanel.active = false;
        }
        if (this.pauseButton) {
            this.pauseButton.active = false;
        }
        if (this.pausePanel) {
            this.pausePanel.active = false;
        }
        
        // Show main menu at start
        this.showMainMenu();
    }

    setupButtons() {
        // Main menu buttons
        if (this.startButton) {
            const startHandler = this.startButton.getComponent('cursor-target');
            if (startHandler) {
                startHandler.onClick.add(() => this.onStartClicked());
            }
        }
        
        if (this.exitButton) {
            const exitHandler = this.exitButton.getComponent('cursor-target');
            if (exitHandler) {
                exitHandler.onClick.add(() => this.onExitClicked());
            }
        }
        
        // Difficulty buttons
        if (this.easyButton) {
            const easyHandler = this.easyButton.getComponent('cursor-target');
            if (easyHandler) {
                easyHandler.onClick.add(() => this.onDifficultySelected('easy'));
            }
        }
        
        if (this.mediumButton) {
            const mediumHandler = this.mediumButton.getComponent('cursor-target');
            if (mediumHandler) {
                mediumHandler.onClick.add(() => this.onDifficultySelected('medium'));
            }
        }
        
        if (this.hardButton) {
            const hardHandler = this.hardButton.getComponent('cursor-target');
            if (hardHandler) {
                hardHandler.onClick.add(() => this.onDifficultySelected('hard'));
            }
        }
        
        if (this.backButton) {
            const backHandler = this.backButton.getComponent('cursor-target');
            if (backHandler) {
                backHandler.onClick.add(() => this.showMainMenu());
            }
        }
        
        // In-game buttons
        if (this.pauseButton) {
            const pauseHandler = this.pauseButton.getComponent('cursor-target');
            if (pauseHandler) {
                pauseHandler.onClick.add(() => this.pauseGame());
            }
        }
        
        if (this.resumeButton) {
            const resumeHandler = this.resumeButton.getComponent('cursor-target');
            if (resumeHandler) {
                resumeHandler.onClick.add(() => this.resumeGame());
            }
        }
        
        if (this.quitButton) {
            const quitHandler = this.quitButton.getComponent('cursor-target');
            if (quitHandler) {
                quitHandler.onClick.add(() => this.quitToMainMenu());
            }
        }
    }

    onStartClicked() {
        console.log('Start button clicked');
        this.hasClickedStart = true;
        this.showDifficultyMenu();
    }

    onExitClicked() {
        console.log('Exit button clicked');
        // In VR/WebXR, we can't actually close the window
        // Show a message instead
        if (this.menuTitleText) {
            const titleComp = this.menuTitleText.getComponent('text');
            if (titleComp) {
                titleComp.text = "Remove headset to exit";
            }
        }
        
        // On desktop browser, we can try to close
        if (!navigator.xr) {
            window.close();
        }
    }

    onDifficultySelected(difficulty) {
        console.log('Difficulty selected:', difficulty);
        
        // Only allow difficulty selection if start button was clicked first
        if (!this.hasClickedStart) {
            console.log('Cannot select difficulty - must click START first!');
            return;
        }
        
        // Configure game based on difficulty
        if (this.mathGame) {
            switch(difficulty) {
                case 'easy':
                    this.mathGame.timePerQuestion = 20.0; // 20 seconds
                    this.mathGame.health = 5; // 5 health
                    this.mathGame.questionsToWin = 10;
                    break;
                    
                case 'medium':
                    this.mathGame.timePerQuestion = 15.0; // 15 seconds
                    this.mathGame.health = 3; // 3 health
                    this.mathGame.questionsToWin = 10;
                    break;
                    
                case 'hard':
                    this.mathGame.timePerQuestion = 10.0; // 10 seconds
                    this.mathGame.health = 2; // 2 health
                    this.mathGame.questionsToWin = 15;
                    break;
            }
            
            // Reset game state
            this.mathGame.score = 0;
            this.mathGame.consecutiveCorrect = 0;
            this.mathGame.gameStarted = true; // Allow game to start!
            
            // Clear game over message
            if (this.mathGame.gameOverPanel) {
                const gameOverTextComp = this.mathGame.gameOverPanel.getComponent('text');
                if (gameOverTextComp) {
                    gameOverTextComp.text = "";
                }
                this.mathGame.gameOverPanel.active = false;
            }
            
            // Reset monster
            if (this.mathGame.monster) {
                this.mathGame.monster.reset();
            }
            
            this.mathGame.updateHUD();
        }
        
        // Show game, hide menus
        this.showGame();
    }

    showMainMenu() {
        console.log('Showing main menu');
        
        // Show main menu panel and its buttons
        if (this.mainMenuPanel) {
            this.mainMenuPanel.active = true;
            console.log('Main menu shown');
        }
        if (this.startButton) this.startButton.active = true;
        if (this.exitButton) this.exitButton.active = true;
        if (this.menuTitleText) this.menuTitleText.active = true;
        
        // Hide difficulty panel and its buttons
        if (this.difficultyPanel) {
            this.difficultyPanel.active = false;
        }
        if (this.easyButton) this.easyButton.active = false;
        if (this.mediumButton) this.mediumButton.active = false;
        if (this.hardButton) this.hardButton.active = false;
        if (this.backButton) this.backButton.active = false;
        if (this.difficultyTitleText) this.difficultyTitleText.active = false;
        
        // Hide game panel
        if (this.gamePanel) {
            this.gamePanel.active = false;
            console.log('Game panel hidden');
        }
        
        // Hide pause panel and its buttons
        if (this.pausePanel) {
            this.pausePanel.active = false;
        }
        if (this.pauseButton) {
            this.pauseButton.active = false;
            console.log('Pause button hidden');
        }
        if (this.resumeButton) this.resumeButton.active = false;
        if (this.quitButton) this.quitButton.active = false;
        
        // Reset the start button flag
        this.hasClickedStart = false;
        
        // Stop the game when returning to main menu
        if (this.mathGame) {
            this.mathGame.gameStarted = false;
            this.mathGame.timerActive = false;
        }
        
        // Hide game over panel
        if (this.mathGame && this.mathGame.gameOverPanel) {
            this.mathGame.gameOverPanel.active = false;
        }
        
        // Reset title
        if (this.menuTitleText) {
            const titleComp = this.menuTitleText.getComponent('text');
            if (titleComp) {
                titleComp.text = "NUMBER NINJAS";
            }
        }
    }

    showDifficultyMenu() {
        console.log('Showing difficulty menu');
        
        // Hide main menu panel and its buttons
        if (this.mainMenuPanel) {
            this.mainMenuPanel.active = false;
        }
        if (this.startButton) this.startButton.active = false;
        if (this.exitButton) this.exitButton.active = false;
        if (this.menuTitleText) this.menuTitleText.active = false;
        
        // Show difficulty panel and its buttons
        if (this.difficultyPanel) {
            this.difficultyPanel.active = true;
        }
        if (this.easyButton) this.easyButton.active = true;
        if (this.mediumButton) this.mediumButton.active = true;
        if (this.hardButton) this.hardButton.active = true;
        if (this.backButton) this.backButton.active = true;
        if (this.difficultyTitleText) this.difficultyTitleText.active = true;
        
        // Hide game and pause
        if (this.gamePanel) {
            this.gamePanel.active = false;
        }
        if (this.pausePanel) {
            this.pausePanel.active = false;
        }
        if (this.pauseButton) {
            this.pauseButton.active = false;
        }
        
        // Make sure game is stopped
        if (this.mathGame) {
            this.mathGame.gameStarted = false;
            this.mathGame.timerActive = false;
        }
    }

    showGame() {
        console.log('Starting game');
        
        // IMMEDIATELY hide all menu panels AND their buttons
        if (this.mainMenuPanel) {
            this.mainMenuPanel.active = false;
            console.log('Main menu hidden');
        }
        // Hide main menu buttons explicitly
        if (this.startButton) this.startButton.active = false;
        if (this.exitButton) this.exitButton.active = false;
        if (this.menuTitleText) this.menuTitleText.active = false;
        
        if (this.difficultyPanel) {
            this.difficultyPanel.active = false;
            console.log('Difficulty menu hidden');
        }
        // Hide difficulty buttons explicitly
        if (this.easyButton) this.easyButton.active = false;
        if (this.mediumButton) this.mediumButton.active = false;
        if (this.hardButton) this.hardButton.active = false;
        if (this.backButton) this.backButton.active = false;
        if (this.difficultyTitleText) this.difficultyTitleText.active = false;
        
        if (this.pausePanel) {
            this.pausePanel.active = false;
        }
        // Hide pause menu buttons
        if (this.resumeButton) this.resumeButton.active = false;
        if (this.quitButton) this.quitButton.active = false;
        
        // Show game panel and pause button
        if (this.gamePanel) {
            this.gamePanel.active = true;
            console.log('Game panel shown');
        }
        if (this.pauseButton) {
            this.pauseButton.active = true;
            console.log('Pause button shown');
        }
        
        // Start the game
        if (this.mathGame) {
            this.mathGame.nextQuestion();
        }
    }

    pauseGame() {
        console.log('Game paused');
        
        // Stop timer and game
        if (this.mathGame) {
            this.mathGame.timerActive = false;
            this.mathGame.processingAnswer = true; // Prevent answering while paused
        }
        
        // Show pause panel AND its buttons
        if (this.pausePanel) {
            this.pausePanel.active = true;
        }
        if (this.resumeButton) {
            this.resumeButton.active = true;
            console.log('Resume button shown');
        }
        if (this.quitButton) {
            this.quitButton.active = true;
            console.log('Quit button shown');
        }
        
        // Hide the pause button itself
        if (this.pauseButton) {
            this.pauseButton.active = false;
        }
    }

    resumeGame() {
        console.log('Game resumed');
        
        // Resume timer and game
        if (this.mathGame) {
            this.mathGame.timerActive = true;
            this.mathGame.processingAnswer = false;
        }
        
        // Hide pause panel AND its buttons
        if (this.pausePanel) {
            this.pausePanel.active = false;
        }
        if (this.resumeButton) {
            this.resumeButton.active = false;
            console.log('Resume button hidden');
        }
        if (this.quitButton) {
            this.quitButton.active = false;
            console.log('Quit button hidden');
        }
        
        // Show the pause button again
        if (this.pauseButton) {
            this.pauseButton.active = true;
        }
    }

    quitToMainMenu() {
        console.log('Quitting to main menu - showing menus again');
        
        // Stop the game
        if (this.mathGame) {
            this.mathGame.gameStarted = false;
            this.mathGame.timerActive = false;
            
            // Reset monster
            if (this.mathGame.monster) {
                this.mathGame.monster.reset();
            }
        }
        
        // Hide pause panel first
        if (this.pausePanel) {
            this.pausePanel.active = false;
        }
        
        // Return to main menu (this will show the menu panels again)
        this.showMainMenu();
    }

    // Call this from MathGame when game ends
    returnToMainMenu() {
        console.log('Game ended - returning to main menu');
        
        // Stop the game
        if (this.mathGame) {
            this.mathGame.gameStarted = false; // Prevent game from running
            this.mathGame.timerActive = false; // Stop timer
            
            // Reset monster
            if (this.mathGame.monster) {
                this.mathGame.monster.reset();
            }
        }
        
        // Show menus again
        this.showMainMenu();
    }
}
