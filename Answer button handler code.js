import { Component, Type } from '@wonderlandengine/api';
import { CursorTarget } from '@wonderlandengine/components';

/**
 * AnswerButtonHandler component.
 *
 * Connects answer buttons to the MathGame component.
 * Each button displays an answer option and triggers checkAnswer when clicked.
 */
export class AnswerButtonHandler extends Component {
    static TypeName = 'answer-button-handler';
    
    static Properties = {
        /** The MathGame component object */
        mathGameObject: { type: Type.Object },
        /** Index of this answer button (0-3) */
        answerIndex: { type: Type.Int },
        /** Text object to display the answer */
        answerText: { type: Type.Object }
    };

    start() {
        // Get reference to the math game
        this.mathGame = this.mathGameObject.getComponent('math-game');
        
        // Get the cursor target component
        this.target = this.object.getComponent(CursorTarget);
        
        if (!this.target) {
            console.error('AnswerButtonHandler requires a CursorTarget component');
            return;
        }
        
        // Get the text component
        this.textComponent = this.answerText.getComponent('text');
    }

    onActivate() {
        if (this.target) {
            this.target.onClick.add(this.onButtonClick);
        }
    }

    onDeactivate() {
        if (this.target) {
            this.target.onClick.remove(this.onButtonClick);
        }
    }

    /**
     * Called when the button is clicked
     */
    onButtonClick = () => {
        if (this.mathGame) {
            this.mathGame.checkAnswer(this.answerIndex);
        }
    };

    /**
     * Updates the displayed answer text
     * Called by MathGame when generating new questions
     */
    updateAnswerText(answerValue) {
        if (this.textComponent) {
            this.textComponent.text = answerValue.toString();
        }
    }
}

