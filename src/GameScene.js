class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    preload() {
        const colors = ['blue', 'green', 'pink', 'purple', 'red', 'yellow'];
        const shapes = ['circle', 'rhombus', 'square'];
        colors.forEach(color => {
            shapes.forEach(shape => {
                this.load.image(`${color}_${shape}`, `assets/${color}_body_${shape}.png`);
            });
        });

        this.load.image('face_smile_open', 'assets/face_smile_open_eye.png');
        this.load.image('face_smile_open_2', 'assets/face_smile_open_eye_2.png');
        this.load.image('face_smile_open_3', 'assets/face_smile_open_eye_3.png');
        this.load.image('face_smile_closed', 'assets/face_smile_closed_eye.png');
        this.load.image('face_frown_open', 'assets/face_frown_open_eye.png');
        this.load.image('face_frown_open_2', 'assets/face_frown_open_eye_2.png');
        this.load.image('face_frown_closed', 'assets/face_frown_closed_eye.png');
        this.load.image('face_frown_closed_2', 'assets/face_frown_closed_eye_2.png');
        this.load.image('face_grimace_open', 'assets/face_grimace_open_eye.png');
    }

    create() {
        this.COLORS = ['blue', 'green', 'pink', 'purple', 'red', 'yellow'];
        this.COLOR_DISPLAY = { blue: 'Blue', green: 'Green', pink: 'Pink', purple: 'Purple', red: 'Red', yellow: 'Yellow' };
        this.SHAPES = ['circle', 'rhombus', 'square'];
        this.SHAPE_DISPLAY = { circle: 'Circle', rhombus: 'Rhombus', square: 'Square' };
        this.EXPRESSIONS = ['smile', 'frown', 'grimace'];
        this.EXPRESSION_DISPLAY = { smile: 'Smiling', frown: 'Frowning', grimace: 'Grimacing' };
        this.EYES = ['open', 'closed'];
        this.EYE_DISPLAY = { open: 'Open Eyes', closed: 'Closed Eyes' };

        this.FACE_VARIANTS = [
            'face_smile_open', 'face_smile_open_2', 'face_smile_open_3', 'face_smile_closed',
            'face_frown_open', 'face_frown_open_2', 'face_frown_closed', 'face_frown_closed_2',
            'face_grimace_open'
        ];

        this.FACE_MAP = {
            'face_smile_open': { expression: 'smile', eyes: 'open' },
            'face_smile_open_2': { expression: 'smile', eyes: 'open' },
            'face_smile_open_3': { expression: 'smile', eyes: 'open' },
            'face_smile_closed': { expression: 'smile', eyes: 'closed' },
            'face_frown_open': { expression: 'frown', eyes: 'open' },
            'face_frown_open_2': { expression: 'frown', eyes: 'open' },
            'face_frown_closed': { expression: 'frown', eyes: 'closed' },
            'face_frown_closed_2': { expression: 'frown', eyes: 'closed' },
            'face_grimace_open': { expression: 'grimace', eyes: 'open' }
        };

        this.FACES_PER_VARIANT = {
            'face_smile_open': ['face_smile_open', 'face_smile_open_2', 'face_smile_open_3'],
            'face_frown_open': ['face_frown_open', 'face_frown_open_2'],
            'face_frown_closed': ['face_frown_closed', 'face_frown_closed_2']
        };

        this.VARIANT_KEYS = Object.keys(this.FACES_PER_VARIANT);

        this.BODY_SCALE = 0.45;
        this.FACE_SCALE = 0.45;

        this.round = 0;
        this.totalRounds = 5;
        this.roundScores = [];
        this.totalScore = 0;
        this.roundStartTime = 0;
        this.selectedFaces = new Set();
        this.submitSubmitted = false;

        this.showTitle();
    }

    showTitle() {
        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;

        const bg = this.add.graphics();
        bg.fillGradientStyle(0x4a1a6b, 0x4a1a6b, 0x1a0a3b, 0x1a0a3b, 1);
        bg.fillRect(0, 0, this.scale.width, this.scale.height);

        for (let i = 0; i < 12; i++) {
            const fx = Phaser.Math.Between(60, this.scale.width - 60);
            const fy = Phaser.Math.Between(60, this.scale.height - 60);
            const ci = Phaser.Math.Between(0, this.COLORS.length - 1);
            const si = Phaser.Math.Between(0, this.SHAPES.length - 1);
            this.add.image(fx, fy, `${this.COLORS[ci]}_${this.SHAPES[si]}`).setScale(0.22).setAlpha(0.15).setAngle(Phaser.Math.Between(-30, 30));
        }

        const title = this.add.text(cx, cy - 120, 'FACE CLICKER', {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '64px',
            fontStyle: 'bold',
            color: '#FFD700',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5);

        const subtitle = this.add.text(cx, cy - 50, 'Select the faces that match the criteria!', {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '22px',
            color: '#ddd'
        }).setOrigin(0.5);

        const rules = this.add.text(cx, cy + 20, '5 Rounds  •  Click matching faces  •  Be fast & accurate!', {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '18px',
            color: '#aaa'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: [title],
            y: cy - 125,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        const startBtn = this.add.text(cx, cy + 110, '▶  START GAME', {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '32px',
            fontStyle: 'bold',
            color: '#ffffff',
            backgroundColor: '#e94560',
            padding: { x: 30, y: 15 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        startBtn.on('pointerover', () => {
            startBtn.setStyle({ backgroundColor: '#ff6b81' });
            this.tweens.add({ targets: startBtn, scaleX: 1.08, scaleY: 1.08, duration: 150, ease: 'Quad.easeOut' });
        });
        startBtn.on('pointerout', () => {
            startBtn.setStyle({ backgroundColor: '#e94560' });
            this.tweens.add({ targets: startBtn, scaleX: 1, scaleY: 1, duration: 150, ease: 'Quad.easeOut' });
        });
        startBtn.on('pointerdown', () => {
            this.cameras.main.fadeOut(400, 0, 0, 0);
            this.time.delayedCall(400, () => {
                this.round = 0;
                this.roundScores = [];
                this.totalScore = 0;
                this.startRound();
            });
        });
    }

    startRound() {
        this.selectedFaces = new Set();
        this.submitSubmitted = false;
        this.round++;

        const numFaces = 6 + Math.min(this.round - 1, 3);
        const faces = this.generateFaces(numFaces);
        const criteria = this.generateCriteria(faces);

        this.cameras.main.fadeIn(300);

        this.time.delayedCall(50, () => {
            this.displayRound(faces, criteria);
        });
    }

    generateFaces(count) {
        const faces = [];
        const usedCombos = new Set();

        for (let i = 0; i < count; i++) {
            let color, shape, faceKey, combo;
            let attempts = 0;
            do {
                color = Phaser.Utils.Array.GetRandom(this.COLORS);
                shape = Phaser.Utils.Array.GetRandom(this.SHAPES);
                const baseKey = Phaser.Utils.Array.GetRandom(this.VARIANT_KEYS);
                const variants = this.FACES_PER_VARIANT[baseKey];
                faceKey = Phaser.Utils.Array.GetRandom(variants);
                combo = `${color}_${shape}_${faceKey}`;
                attempts++;
            } while (usedCombos.has(combo) && attempts < 100);
            usedCombos.add(combo);

            faces.push({
                id: i,
                color,
                shape,
                faceKey,
                expression: this.FACE_MAP[faceKey].expression,
                eyes: this.FACE_MAP[faceKey].eyes,
                bodyKey: `${color}_${shape}`
            });
        }
        return faces;
    }

    generateCriteria(faces) {
        const generators = [
            () => this.criteriaByColor(faces),
            () => this.criteriaByShape(faces),
            () => this.criteriaByExpression(faces),
            () => this.criteriaByEyes(faces),
            () => this.criteriaByColorAndShape(faces),
            () => this.criteriaByExpressionAndEyes(faces)
        ];

        for (let attempt = 0; attempt < 20; attempt++) {
            const difficultyIndex = Math.min(Math.floor(this.round / 2), generators.length - 1);
            const pool = generators.slice(0, difficultyIndex + 2);
            const gen = Phaser.Utils.Array.GetRandom(pool);
            const criteria = gen();
            if (faces.some(criteria.test)) {
                return criteria;
            }
        }
        return this.criteriaByColor(faces);
    }

    criteriaByColor(faces) {
        const color = Phaser.Utils.Array.GetRandom(this.COLORS);
        return {
            text: `Select all ${this.COLOR_DISPLAY[color]} faces`,
            test: f => f.color === color
        };
    }

    criteriaByShape(faces) {
        const shape = Phaser.Utils.Array.GetRandom(this.SHAPES);
        return {
            text: `Select all ${this.SHAPE_DISPLAY[shape]} faces`,
            test: f => f.shape === shape
        };
    }

    criteriaByExpression(faces) {
        const expr = Phaser.Utils.Array.GetRandom(this.EXPRESSIONS);
        return {
            text: `Select all ${this.EXPRESSION_DISPLAY[expr]} faces`,
            test: f => f.expression === expr
        };
    }

    criteriaByEyes(faces) {
        const eyes = Phaser.Utils.Array.GetRandom(this.EYES);
        return {
            text: `Select all faces with ${this.EYE_DISPLAY[eyes]}`,
            test: f => f.eyes === eyes
        };
    }

    criteriaByColorAndShape(faces) {
        const color = Phaser.Utils.Array.GetRandom(this.COLORS);
        const shape = Phaser.Utils.Array.GetRandom(this.SHAPES);
        return {
            text: `Select all ${this.COLOR_DISPLAY[color]} ${this.SHAPE_DISPLAY[shape]} faces`,
            test: f => f.color === color && f.shape === shape
        };
    }

    criteriaByExpressionAndEyes(faces) {
        const expr = Phaser.Utils.Array.GetRandom(this.EXPRESSIONS);
        const eyes = Phaser.Utils.Array.GetRandom(this.EYES);
        return {
            text: `Select all ${this.EXPRESSION_DISPLAY[expr]} faces with ${this.EYE_DISPLAY[eyes]}`,
            test: f => f.expression === expr && f.eyes === eyes
        };
    }

    displayRound(faces, criteria) {
        this.children.removeAll();
        this.faceContainers = [];

        const W = this.scale.width;
        const H = this.scale.height;

        const bg = this.add.graphics();
        bg.fillGradientStyle(0x2c1654, 0x2c1654, 0x0f0525, 0x0f0525, 1);
        bg.fillRect(0, 0, W, H);

        const topBar = this.add.graphics();
        topBar.fillStyle(0x1a0a3b, 0.9);
        topBar.fillRect(0, 0, W, 70);
        topBar.lineStyle(2, 0xFFD700, 0.5);
        topBar.lineBetween(0, 70, W, 70);

        this.add.text(20, 22, `ROUND ${this.round} / ${this.totalRounds}`, {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '22px',
            fontStyle: 'bold',
            color: '#FFD700'
        });

        const criteriaBg = this.add.graphics();
        const critText = this.add.text(W / 2, 100, criteria.text, {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '26px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
            wordWrap: { width: W - 80 }
        }).setOrigin(0.5, 0);

        const critBounds = critText.getBounds();
        const pad = 16;
        criteriaBg.fillStyle(0xe94560, 0.85);
        criteriaBg.fillRoundedRect(
            critBounds.x - pad, critBounds.y - pad / 2,
            critBounds.width + pad * 2, critBounds.height + pad,
            12
        );
        criteriaBg.setDepth(critText.depth - 1);

        const areaTop = critBounds.bottom + 30;
        const areaBottom = H - 90;
        const areaHeight = areaBottom - areaTop;

        const cols = Math.ceil(Math.sqrt(faces.length * 1.5));
        const rows = Math.ceil(faces.length / cols);
        const cellW = (W - 60) / cols;
        const cellH = areaHeight / rows;

        const bodyScale = this.BODY_SCALE * Math.min(cellW / 180, cellH / 200, 1);
        const faceScale = this.FACE_SCALE * Math.min(cellW / 180, cellH / 200, 1);

        faces.forEach((face, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = 30 + cellW * col + cellW / 2;
            const y = areaTop + cellH * row + cellH / 2;

            const container = this.add.container(x, y);

            const body = this.add.image(0, 0, face.bodyKey).setScale(bodyScale);
            const faceImg = this.add.image(0, -5, face.faceKey).setScale(faceScale);
            container.add([body, faceImg]);

            const hitArea = this.add.rectangle(0, 0, body.displayWidth, body.displayHeight, 0xffffff, 0.001);
            container.add(hitArea);
            hitArea.setInteractive({ useHandCursor: true });

            const outline = this.add.graphics();
            outline.lineStyle(3, 0xFFD700, 0);
            const ow = body.displayWidth + 8;
            const oh = body.displayHeight + 8;
            outline.strokeRoundedRect(-ow / 2, -oh / 2, ow, oh, 10);
            container.add(outline);

            const checkmark = this.add.text(ow / 2 - 5, -oh / 2 + 5, '✓', {
                fontFamily: '"Segoe UI", Arial, sans-serif',
                fontSize: '24px',
                fontStyle: 'bold',
                color: '#00ff88'
            }).setOrigin(0.5).setAlpha(0);
            container.add(checkmark);

            const faceObj = { container, face, outline, checkmark, selected: false };

            hitArea.on('pointerdown', () => {
                this.toggleFaceSelection(faceObj);
            });
            hitArea.on('pointerover', () => {
                if (!faceObj.selected) {
                    this.tweens.add({ targets: container, scaleX: 1.08, scaleY: 1.08, duration: 120, ease: 'Quad.easeOut' });
                    outline.clear();
                    outline.lineStyle(2, 0xffffff, 0.4);
                    outline.strokeRoundedRect(-ow / 2, -oh / 2, ow, oh, 10);
                }
            });
            hitArea.on('pointerout', () => {
                if (!faceObj.selected) {
                    this.tweens.add({ targets: container, scaleX: 1, scaleY: 1, duration: 120, ease: 'Quad.easeOut' });
                    outline.clear();
                    outline.lineStyle(3, 0xFFD700, 0);
                    outline.strokeRoundedRect(-ow / 2, -oh / 2, ow, oh, 10);
                }
            });

            this.faceContainers.push(faceObj);
        });

        this.criteria = criteria;
        this.roundStartTime = Date.now();
        this.timerText = this.add.text(W - 20, 22, '0.0s', {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '22px',
            color: '#aaa'
        }).setOrigin(1, 0);

        this.timerEvent = this.time.addEvent({
            delay: 100,
            callback: () => {
                const elapsed = (Date.now() - this.roundStartTime) / 1000;
                this.timerText.setText(elapsed.toFixed(1) + 's');
            },
            loop: true
        });

        const bottomBar = this.add.graphics();
        bottomBar.fillStyle(0x1a0a3b, 0.9);
        bottomBar.fillRect(0, H - 80, W, 80);
        bottomBar.lineStyle(2, 0xFFD700, 0.5);
        bottomBar.lineBetween(0, H - 80, W, H - 80);

        this.add.text(W / 2, H - 40, 'SPACE / ENTER  to  SUBMIT', {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '20px',
            color: '#aaa'
        }).setOrigin(0.5);

        this.submitKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.submitKey2 = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    }

    toggleFaceSelection(faceObj) {
        faceObj.selected = !faceObj.selected;
        const container = faceObj.container;
        const outline = faceObj.outline;
        const checkmark = faceObj.checkmark;
        const ow = faceObj.container.list[0].displayWidth + 8;
        const oh = faceObj.container.list[0].displayHeight + 8;

        if (faceObj.selected) {
            this.selectedFaces.add(faceObj.face.id);
            outline.clear();
            outline.lineStyle(3, 0xFFD700, 1);
            outline.strokeRoundedRect(-ow / 2, -oh / 2, ow, oh, 10);
            outline.fillStyle(0xFFD700, 0.12);
            outline.fillRoundedRect(-ow / 2, -oh / 2, ow, oh, 10);
            checkmark.setAlpha(1);
            this.tweens.add({ targets: container, scaleX: 1.05, scaleY: 1.05, duration: 150, ease: 'Back.easeOut' });
        } else {
            this.selectedFaces.delete(faceObj.face.id);
            outline.clear();
            outline.lineStyle(3, 0xFFD700, 0);
            outline.strokeRoundedRect(-ow / 2, -oh / 2, ow, oh, 10);
            checkmark.setAlpha(0);
            this.tweens.add({ targets: container, scaleX: 1, scaleY: 1, duration: 150, ease: 'Quad.easeOut' });
        }
    }

    update() {
        if (this.submitKey && Phaser.Input.Keyboard.JustDown(this.submitKey)) {
            this.submitRound();
        }
        if (this.submitKey2 && Phaser.Input.Keyboard.JustDown(this.submitKey2)) {
            this.submitRound();
        }
    }

    submitRound() {
        if (this.submitSubmitted) return;
        this.submitSubmitted = true;
        this.submitKey = null;
        this.submitKey2 = null;
        if (this.timerEvent) this.timerEvent.remove();

        const elapsed = (Date.now() - this.roundStartTime) / 1000;
        const criteria = this.criteria;
        const faceObjs = this.faceContainers;

        let correctHits = 0;
        let missed = 0;
        let wrongHits = 0;
        let totalTargets = 0;

        faceObjs.forEach(fo => {
            const shouldBeSelected = criteria.test(fo.face);
            const wasSelected = fo.selected;
            if (shouldBeSelected) totalTargets++;
            if (shouldBeSelected && wasSelected) correctHits++;
            if (shouldBeSelected && !wasSelected) missed++;
            if (!shouldBeSelected && wasSelected) wrongHits++;

            const ow = fo.container.list[0].displayWidth + 8;
            const oh = fo.container.list[0].displayHeight + 8;

            if (shouldBeSelected && !wasSelected) {
                fo.outline.clear();
                fo.outline.lineStyle(3, 0xff4444, 1);
                fo.outline.strokeRoundedRect(-ow / 2, -oh / 2, ow, oh, 10);
                fo.outline.fillStyle(0xff4444, 0.15);
                fo.outline.fillRoundedRect(-ow / 2, -oh / 2, ow, oh, 10);
            } else if (shouldBeSelected && wasSelected) {
                fo.outline.clear();
                fo.outline.lineStyle(3, 0x00ff88, 1);
                fo.outline.strokeRoundedRect(-ow / 2, -oh / 2, ow, oh, 10);
                fo.outline.fillStyle(0x00ff88, 0.15);
                fo.outline.fillRoundedRect(-ow / 2, -oh / 2, ow, oh, 10);
            } else if (!shouldBeSelected && wasSelected) {
                fo.outline.clear();
                fo.outline.lineStyle(3, 0xff4444, 1);
                fo.outline.strokeRoundedRect(-ow / 2, -oh / 2, ow, oh, 10);
                fo.outline.fillStyle(0xff4444, 0.15);
                fo.outline.fillRoundedRect(-ow / 2, -oh / 2, ow, oh, 10);
            }
        });

        const accuracy = totalTargets > 0 ? correctHits / totalTargets : 1;
        const timeBonus = Math.max(0, Math.floor(50 - elapsed * 2));
        const roundScore = correctHits * 100 - missed * 50 - wrongHits * 75 + timeBonus;
        const clampedScore = Math.max(0, roundScore);

        this.roundScores.push({
            round: this.round,
            correctHits,
            missed,
            wrongHits,
            time: elapsed,
            timeBonus,
            score: clampedScore,
            totalTargets
        });

        if (this.round < this.totalRounds) {
            this.cameras.main.fadeOut(250, 0, 0, 0);
            this.time.delayedCall(250, () => {
                this.startRound();
            });
        } else {
            this.showResults();
        }
    }

    showResults() {
        this.children.removeAll();

        const W = this.scale.width;
        const H = this.scale.height;

        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a0a3b, 0x1a0a3b, 0x0f0525, 0x0f0525, 1);
        bg.fillRect(0, 0, W, H);

        for (let i = 0; i < 8; i++) {
            const fx = Phaser.Math.Between(60, W - 60);
            const fy = Phaser.Math.Between(60, H - 60);
            this.add.image(fx, fy, `${this.COLORS[i % this.COLORS.length]}_${this.SHAPES[i % this.SHAPES.length]}`)
                .setScale(0.2).setAlpha(0.1).setAngle(Phaser.Math.Between(-30, 30));
        }

        this.add.text(W / 2, 40, 'GAME OVER', {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '44px',
            fontStyle: 'bold',
            color: '#FFD700',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        let totalCorrect = 0;
        let totalMissed = 0;
        let totalWrong = 0;
        let totalTime = 0;
        let totalScore = 0;

        const headerY = 90;
        const colX = [W / 2 - 300, W / 2 - 150, W / 2 - 40, W / 2 + 50, W / 2 + 140, W / 2 + 240, W / 2 + 340];
        const headers = ['Round', 'Correct', 'Missed', 'Wrong', 'Time', 'Bonus', 'Score'];
        const headerColors = ['#ccc', '#00ff88', '#ff6666', '#ff4444', '#88ccff', '#FFD700', '#ffffff'];

        headers.forEach((h, i) => {
            this.add.text(colX[i], headerY, h, {
                fontFamily: '"Segoe UI", Arial, sans-serif',
                fontSize: '16px',
                fontStyle: 'bold',
                color: headerColors[i]
            }).setOrigin(0.5);
        });

        const sep = this.add.graphics();
        sep.lineStyle(1, 0xFFD700, 0.3);
        sep.lineBetween(W / 2 - 340, headerY + 22, W / 2 + 380, headerY + 22);

        this.roundScores.forEach((rs, i) => {
            const y = headerY + 40 + i * 36;
            const vals = [
                `${rs.round}`,
                `${rs.correctHits}/${rs.totalTargets}`,
                `${rs.missed}`,
                `${rs.wrongHits}`,
                `${rs.time.toFixed(1)}s`,
                `+${rs.timeBonus}`,
                `${rs.score}`
            ];
            vals.forEach((v, j) => {
                this.add.text(colX[j], y, v, {
                    fontFamily: '"Segoe UI", Arial, sans-serif',
                    fontSize: '18px',
                    color: j === 0 ? '#ccc' : headerColors[j]
                }).setOrigin(0.5);
            });

            totalCorrect += rs.correctHits;
            totalMissed += rs.missed;
            totalWrong += rs.wrongHits;
            totalTime += rs.time;
            totalScore += rs.score;
        });

        const totalsY = headerY + 40 + this.roundScores.length * 36 + 10;
        const sep2 = this.add.graphics();
        sep2.lineStyle(1, 0xFFD700, 0.3);
        sep2.lineBetween(W / 2 - 340, totalsY - 5, W / 2 + 380, totalsY - 5);

        const totalVals = [
            'TOTAL',
            `${totalCorrect}`,
            `${totalMissed}`,
            `${totalWrong}`,
            `${totalTime.toFixed(1)}s`,
            '',
            `${totalScore}`
        ];
        totalVals.forEach((v, j) => {
            if (v === '') return;
            this.add.text(colX[j], totalsY + 5, v, {
                fontFamily: '"Segoe UI", Arial, sans-serif',
                fontSize: '20px',
                fontStyle: 'bold',
                color: '#FFD700'
            }).setOrigin(0.5);
        });

        const gradeY = totalsY + 70;
        const grade = this.calculateGrade(totalScore);
        this.add.text(W / 2, gradeY, `FINAL SCORE: ${totalScore}`, {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '36px',
            fontStyle: 'bold',
            color: '#FFD700',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);

        this.add.text(W / 2, gradeY + 50, `GRADE: ${grade.letter}`, {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '48px',
            fontStyle: 'bold',
            color: grade.color,
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        this.add.text(W / 2, gradeY + 95, grade.message, {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '20px',
            color: '#aaa'
        }).setOrigin(0.5);

        const playAgainBtn = this.add.text(W / 2, gradeY + 155, '▶  PLAY AGAIN', {
            fontFamily: '"Segoe UI", Arial, sans-serif',
            fontSize: '28px',
            fontStyle: 'bold',
            color: '#ffffff',
            backgroundColor: '#e94560',
            padding: { x: 30, y: 12 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        playAgainBtn.on('pointerover', () => {
            playAgainBtn.setStyle({ backgroundColor: '#ff6b81' });
            this.tweens.add({ targets: playAgainBtn, scaleX: 1.08, scaleY: 1.08, duration: 150, ease: 'Quad.easeOut' });
        });
        playAgainBtn.on('pointerout', () => {
            playAgainBtn.setStyle({ backgroundColor: '#e94560' });
            this.tweens.add({ targets: playAgainBtn, scaleX: 1, scaleY: 1, duration: 150, ease: 'Quad.easeOut' });
        });
        playAgainBtn.on('pointerdown', () => {
            this.cameras.main.fadeOut(300, 0, 0, 0);
            this.time.delayedCall(300, () => {
                this.round = 0;
                this.roundScores = [];
                this.totalScore = 0;
                this.startRound();
            });
        });
    }

    calculateGrade(score) {
        const maxPerRound = 100 * 3 + 50;
        const maxTotal = maxPerRound * this.totalRounds;
        const pct = score / maxTotal;

        if (pct >= 0.9) return { letter: 'S', color: '#FFD700', message: 'Absolutely perfect!' };
        if (pct >= 0.75) return { letter: 'A', color: '#00ff88', message: 'Amazing performance!' };
        if (pct >= 0.6) return { letter: 'B', color: '#88ccff', message: 'Great job!' };
        if (pct >= 0.45) return { letter: 'C', color: '#ffcc66', message: 'Not bad, keep practicing!' };
        if (pct >= 0.3) return { letter: 'D', color: '#ff8866', message: 'Room for improvement!' };
        return { letter: 'F', color: '#ff4444', message: 'Try again, you can do better!' };
    }
}
