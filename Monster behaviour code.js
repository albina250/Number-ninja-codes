import { Component, Type } from '@wonderlandengine/api';

/**
 * Monster Behavior Component (Movement-Based)
 *
 * Handles monster movement based on game events:
 * - Correct answers: Monster moves backward (defeated)
 * - Wrong answers: Monster moves forward (attacking)
 * - 10 correct answers: Monster disappears or falls
 */
export class MonsterBehavior extends Component {
    static TypeName = 'monster-behavior';
    
    static Properties = {
        /** Starting position offset */
        startX: { type: Type.Float, default: 0 },
        /** How far to move per defeat */
        moveBackDistance: { type: Type.Float, default: 0.5 },
        /** How far to move per attack */
        moveForwardDistance: { type: Type.Float, default: 0.3 }
    };

    start() {
        console.log('MonsterBehavior: Starting on object:', this.object.name);
        
        // Store initial position
        this.initialPosition = this.object.getPositionWorld();
        console.log('Monster initial position:', this.initialPosition);
        
        // Track correct answers (defeats)
        this.defeatCount = 0;
        
        // Track wrong answers (attacks)
        this.attackCount = 0;
        
        // Current position offset
        this.currentOffsetX = 0;
    }

    /**
     * Move the monster to a new position
     */
    moveTo(offsetX) {
        const pos = this.object.getPositionWorld();
        pos[0] = this.initialPosition[0] + offsetX; // Move along X-axis
        this.object.setPositionWorld(pos);
        this.currentOffsetX = offsetX;
        console.log('Monster moved to X offset:', offsetX);
    }

    /**
     * Smoothly animate movement (optional - can be instant)
     */
    smoothMoveTo(targetOffsetX, duration = 0.3) {
        const startOffset = this.currentOffsetX;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = (Date.now() - startTime) / 1000;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const currentOffset = startOffset + (targetOffsetX - startOffset) * eased;
            
            this.moveTo(currentOffset);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    }

    /**
     * Make monster invisible (death)
     */
    hide() {
        console.log('Monster: Hiding (defeated)');
        this.object.active = false;
    }

    /**
     * Make monster visible again
     */
    show() {
        console.log('Monster: Showing');
        this.object.active = true;
    }

    /**
     * Called when player answers correctly
     * Every correct answer: Monster moves backward
     * 10th correct: Monster disappears
     */
    defeat() {
        this.defeatCount++;
        
        console.log(`Monster defeated ${this.defeatCount} times`);

        if (this.defeatCount >= 10) {
            // Tenth correct answer - monster defeated!
            console.log('Monster: Fully defeated - hiding');
            this.hide();
        } else {
            // Move backward (away from player)
            const newOffset = this.currentOffsetX + this.moveBackDistance;
            this.smoothMoveTo(newOffset, 0.2);
            
            // Optional: Make monster flash or shake
            if (this.defeatCount % 3 === 0) {
                this.shake();
            }
        }
    }

    /**
     * Called when player answers incorrectly
     * Monster moves forward (toward player)
     */
    attack(playerPosition) {
        this.attackCount++;
        
        console.log(`Monster attacking - wrong answer #${this.attackCount}`);

        // Move forward (toward player)
        const newOffset = this.currentOffsetX - this.moveForwardDistance;
        this.smoothMoveTo(newOffset, 0.15);
        
        // Optional: Flash red or shake
        this.flash();
    }

    /**
     * Optional: Make monster shake
     */
    shake() {
        const originalX = this.currentOffsetX;
        const shakeAmount = 0.1;
        const shakeDuration = 300; // milliseconds
        const startTime = Date.now();
        
        const doShake = () => {
            const elapsed = Date.now() - startTime;
            if (elapsed < shakeDuration) {
                const offset = originalX + (Math.random() - 0.5) * shakeAmount;
                this.moveTo(offset);
                requestAnimationFrame(doShake);
            } else {
                this.moveTo(originalX);
            }
        };
        
        doShake();
    }

    /**
     * Optional: Flash effect (change scale momentarily)
     */
    flash() {
        const originalScale = this.object.scalingLocal;
        const flashScale = [originalScale[0] * 1.1, originalScale[1] * 1.1, originalScale[2] * 1.1];
        
        this.object.scalingLocal = flashScale;
        
        setTimeout(() => {
            this.object.scalingLocal = originalScale;
        }, 100);
    }

    /**
     * Reset the monster state (useful for restarting the game)
     */
    reset() {
        this.defeatCount = 0;
        this.attackCount = 0;
        this.currentOffsetX = 0;
        this.moveTo(0);
        this.show();
        console.log('Monster: Reset to initial position');
    }
}
