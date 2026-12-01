enchant();
window.onload = function() {
    var game = new Core(256, 224);
    game.preload('images/player.png', 'images/wave.png', 'images/start.png', 'images/gameover.png');
    game.fps = 15;

    // 星の設定
    var STAR_APPEAR_RATE = 1 / 15;  // 1フレームあたりの出現確率(平均で1秒に1個)
    var STAR_MIN_SPEED = 2;         // 1フレームあたりの最小移動量(ドット)
    var STAR_MAX_SPEED = 5;         // 1フレームあたりの最大移動量(ドット)
    var STAR_HIT_DISTANCE = 8;      // プレイヤーとの中心間の距離がこれ以下なら当たり
    // 星の画像(画像ファイルを用意せず、5角の星を描いて作る)
    var STAR_IMAGE = (function() {
        var size = 9;
        var surface = new Surface(size, size);
        var ctx = surface.context;
        var c = size / 2;
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        for (var i = 0; i < 10; i++) {
            var r = (i % 2 === 0) ? c : c * 0.45;
            var angle = Math.PI * i / 5 - Math.PI / 2;
            ctx.lineTo(c + r * Math.cos(angle), c + r * Math.sin(angle));
        }
        ctx.closePath();
        ctx.fill();
        return surface;
    })();

    // ミス(星に触れる・海に沈む)の設定
    var MISS_FRAMES = 45;        // ミスしてからゲームオーバー画面へ移るまでのフレーム数(3秒)
    var MISS_BLINK_FRAMES = 2;   // ミス中にプレイヤーの表示・非表示を切り替える間隔(フレーム数)

    // シャボン玉の設定
    var BUBBLE_APPEAR_RATE = 1 / 45;  // 1フレームあたりの出現確率(平均で3秒に1個)
    var BUBBLE_MIN_SPEED = 1;         // 1フレームあたりの最小上昇量(ドット)
    var BUBBLE_MAX_SPEED = 2;         // 1フレームあたりの最大上昇量(ドット)
    var BUBBLE_SWAY_WIDTH = 8;        // 左右に揺れる幅(中心からの片側、ドット)
    var BUBBLE_SWAY_FRAMES = 30;      // 左右に1往復するのにかかるフレーム数(2秒)
    var BUBBLE_HIT_DISTANCE = 12;     // プレイヤーとの中心間の距離がこれ以下なら割れる
    var BUBBLE_BONUS = 300;           // 割ったときに加算するボーナスポイント
    var BUBBLE_BONUS_FRAMES = 15;     // ボーナス表示を出しておくフレーム数(1秒)
    // シャボン玉の画像(画像ファイルを用意せず、輪郭と光の反射を描いて作る)
    var BUBBLE_IMAGE = (function() {
        var size = 14;
        var surface = new Surface(size, size);
        var ctx = surface.context;
        var c = size / 2;
        ctx.fillStyle = 'rgba(160, 220, 255, 0.25)';
        ctx.strokeStyle = '#a0dcff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(c, c, c - 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(4, 3, 2, 2);  // 左上の光の反射
        return surface;
    })();
    game.onload = function() {
        var createStartScene = function() {
            var scene = new Scene();
            scene.backgroundColor = '#000000';
            var startImage = new Sprite(236, 48);
            startImage.image = game.assets['images/start.png'];
            startImage.x = 10;
            startImage.y = 88;
            scene.addChild(startImage);
            // 許可ダイアログはユーザー操作のイベント処理中にしか表示できないため、
            // iOSがユーザー操作として扱うTOUCH_END(touchend)でセンサー許可を要求する
            startImage.addEventListener(Event.TOUCH_END, function() {
                requestOrientationPermission();
                game.replaceScene(createGameScene());
            });
            return scene;
        };
        var createGameScene = function() {
            var map = new Map(16, 16);
            map.image = game.assets['images/wave.png'];
            map.loadData([
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [ -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 ],
                [  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0 ]
            ]);
            // 背景を左から右へ流す
            // マップは画面幅より1タイル分広いため、左に1タイル分ずらした位置から右へ動かし、
            // 1タイル分動いたら元の位置へ戻すことで途切れずにループさせる
            map.x = -map.tileWidth;
            map.addEventListener(Event.ENTER_FRAME, function() {
                this.x++;
                if (this.x >= 0) {
                    this.x = -this.tileWidth;
                }
            });

            var scoreLabel = new ScoreLabel(120, 5);
            scoreLabel.scaleX = 0.5;
            scoreLabel.scaleY = 0.8;
            var bonus = 0;  // シャボン玉を割って得たボーナスポイントの合計
            // game.frame はページを開いてからの通算フレーム数で、開始画面の待ち時間や
            // 前回のプレイ分も含むため、このプレイを始めた時点のフレーム数を差し引いて0から数える
            var startFrame = game.frame;
            scoreLabel.addEventListener(Event.ENTER_FRAME, function() {
                // ミスした時点で加算を止め、最終スコアを表示したままにする
                if (missed) {
                    return;
                }
                this.score = game.frame - startFrame + bonus;
            });

            // 水面(最下段のタイル)の上端の位置
            var waterY = map.y + map.tileHeight * 13;

            var missed = false;  // ミスした(星に触れた・海に沈んだ)かどうか
            var missAge = 0;     // ミスしてからのフレーム数
            // ミスしたときの処理
            // すぐにはゲームオーバー画面へ移らず、プレイヤーをその場で点滅させて最終スコアを確認できる猶予を作る
            // 同じフレームで複数の処理(海・星との衝突)から呼ばれても一度だけ受け付ける
            var miss = function() {
                if (missed) {
                    return;
                }
                missed = true;
                missAge = 0;
            };

            var player = new Sprite(16, 24);
            player.image = game.assets['images/player.png'];
            player.x = game.width - player.width - 10;  // 画面右上に登場させる
            player.y = 10;
            player.vx = 0;
            player.vy = 2;
            player.frame = 1;
            player.direction = -1;  // 1:右向き -1:左向き(画像は元々左向きのため反転しない)
            player.addEventListener(Event.ENTER_FRAME, function() {
                // ミス後は操作を受け付けずその場で点滅させ、一定時間後にゲームオーバー画面へ移る
                if (missed) {
                    missAge++;
                    this.visible = Math.floor(missAge / MISS_BLINK_FRAMES) % 2 === 1;
                    if (missAge >= MISS_FRAMES) {
                        game.replaceScene(createGameOverScene());
                    }
                    return;
                }
                // Aボタン押下中は上方向へ加速度を追加しつつ羽ばたき動作
                if (game.input.a) {
                    this.frame = this.age % 2;
                    this.vy -= 2;
                }
                else {
                    this.frame = 1;
                }
                // 左押下時は左方向へ加速度を追加しつつ左向きに
                if (game.input.left || game.input.analogX < 0) {
                    this.direction = -1;
                    this.vx--;
                }
                // 右押下時は右方向へ加速度を追加しつつ右向きに
                else if (game.input.right || game.input.analogX > 0) {
                    this.direction = 1;
                    this.vx++;
                }
                // 「現在左向き(scaleX > 0)で右押下(direction > 0)」もしくは
                // 「現在右向き(scaleX < 0)で左押下(direction < 0)」のとき
                // キャラクタの向きを反転
                if (this.scaleX * this.direction > 0) {
                    this.scaleX *= -1;
                }
                // 現在位置に加速度を加算
                this.x += this.vx;
                this.y += this.vy;
                // 画面左端処理(跳ね返り時加速度半減)
                if (this.x < 0) {
                    this.x = 0;
                    this.vx /= 2;
                    this.vx *= -1;
                }
                // 画面右端処理(跳ね返り時加速度半減)
                if (this.x > game.width - this.width) {
                    this.x = game.width - this.width;
                    this.vx /= 2;
                    this.vx *= -1;
                }
                // 画面上端処理(跳ね返り時加速度半減)
                if (this.y < 0) {
                    this.y = 0;
                    this.vy /= 2;
                    this.vy *= -1;
                }
                // 海に沈んだときの処理
                // 体の半分が水面より下に入ったらミスとし、点滅が見えるようその位置で止める
                if (this.y > waterY - this.height / 2) {
                    this.y = waterY - this.height / 2;
                    miss();
                    return;
                }
                // 毎フレーム下方向への加速度を追加
                this.vy++;
            });

            // 星を入れておくグループ(プレイヤーより奥に表示する)
            var stars = new Group();
            // 星の出現・移動
            // 背景と同じく左から右へ流れるよう、画面左外に出現させて右へ飛ばす
            stars.addEventListener(Event.ENTER_FRAME, function() {
                if (Math.random() < STAR_APPEAR_RATE) {
                    var star = createStar();
                    star.x = -star.width;
                    // 水面(最下段のタイル)より上のどこかに出す
                    star.y = Math.floor(Math.random() * (waterY - star.height));
                    star.vx = STAR_MIN_SPEED + Math.random() * (STAR_MAX_SPEED - STAR_MIN_SPEED);
                    star.vy = (Math.random() - 0.5) * 2;  // 少しだけ上下にぶれさせる
                    this.addChild(star);
                }
            });

            // シャボン玉を入れておくグループ
            // マップ(水面)より奥に表示し、水の中から浮かび上がってくるように見せる
            var bubbles = new Group();
            // シャボン玉の出現
            // 水面の下から出し、左右に揺れながら上昇させる
            bubbles.addEventListener(Event.ENTER_FRAME, function() {
                if (Math.random() < BUBBLE_APPEAR_RATE) {
                    var bubble = createBubble();
                    // 揺れても画面の左右からはみ出さない範囲に出す
                    bubble.baseX = BUBBLE_SWAY_WIDTH +
                        Math.floor(Math.random() * (game.width - bubble.width - BUBBLE_SWAY_WIDTH * 2));
                    bubble.x = bubble.baseX;
                    bubble.y = game.height;
                    bubble.vy = BUBBLE_MIN_SPEED + Math.random() * (BUBBLE_MAX_SPEED - BUBBLE_MIN_SPEED);
                    bubble.swayStart = Math.random() * Math.PI * 2;  // 揺れ始めの位置をばらつかせる
                    this.addChild(bubble);
                }
            });

            var scene = new Scene();
            scene.backgroundColor = '#000000';
            scene.addChild(stars);
            scene.addChild(bubbles);
            scene.addChild(player);
            scene.addChild(scoreLabel);
            scene.addChild(map);

            scene.addEventListener(Event.TOUCH_START, function() {
                game.input.a = true;
            });
            scene.addEventListener(Event.TOUCH_END, function() {
                game.input.a = false;
            });
            // 星を1つ作る
            // 画面外へ出たら消え、プレイヤーに当たったらゲームオーバーにする
            var createStar = function() {
                var star = new Sprite(STAR_IMAGE.width, STAR_IMAGE.height);
                star.image = STAR_IMAGE;
                star.addEventListener(Event.ENTER_FRAME, function() {
                    this.x += this.vx;
                    this.y += this.vy;
                    this.rotation += 30;
                    if (this.x > game.width || this.y < -this.height || this.y > game.height) {
                        this.parentNode.removeChild(this);
                        return;
                    }
                    // 見た目の大きさより少し小さい範囲で判定し、かすった程度では当たりにしない
                    if (!missed && this.within(player, STAR_HIT_DISTANCE)) {
                        miss();
                    }
                });
                return star;
            };

            // シャボン玉を1つ作る
            // 画面上端から出たら消え、プレイヤーが触れたら割れてボーナスポイントを加算する
            var createBubble = function() {
                var bubble = new Sprite(BUBBLE_IMAGE.width, BUBBLE_IMAGE.height);
                bubble.image = BUBBLE_IMAGE;
                bubble.addEventListener(Event.ENTER_FRAME, function() {
                    this.y -= this.vy;
                    this.x = this.baseX + BUBBLE_SWAY_WIDTH *
                        Math.sin(this.swayStart + Math.PI * 2 * this.age / BUBBLE_SWAY_FRAMES);
                    if (this.y < -this.height) {
                        this.parentNode.removeChild(this);
                        return;
                    }
                    // ミス後はボーナスを加算しない
                    if (!missed && this.within(player, BUBBLE_HIT_DISTANCE)) {
                        bonus += BUBBLE_BONUS;
                        showBonus(this.x, this.y);
                        this.parentNode.removeChild(this);
                    }
                });
                return bubble;
            };

            // 割った位置に加算したボーナスポイントを少しの間表示する
            var showBonus = function(x, y) {
                var label = new MutableText(0, 0);
                label.text = '+' + BUBBLE_BONUS;
                label.scaleX = 0.5;
                label.scaleY = 0.5;
                // 縮小は中心基準のため、表示位置が割った位置の近くになるよう補正する
                label.x = Math.min(Math.max(x - label.width / 4, -label.width / 4),
                    game.width - label.width * 3 / 4);
                label.y = Math.max(y - label.height / 2, 0);
                label.addEventListener(Event.ENTER_FRAME, function() {
                    this.y--;
                    if (this.age >= BUBBLE_BONUS_FRAMES) {
                        this.parentNode.removeChild(this);
                    }
                });
                scene.addChild(label);
            };
            return scene;
        };

        var createGameOverScene = function() {
            var scene = new Scene();
            scene.backgroundColor = '#000000';
            var gameoverImage = new Sprite(189, 97);
            gameoverImage.image = game.assets['images/gameover.png'];
            gameoverImage.x = 33;
            gameoverImage.y = 63;
            scene.addChild(gameoverImage);
            gameoverImage.addEventListener(Event.TOUCH_START, function() {
                game.replaceScene(createStartScene());
            });
            return scene;
        };

        game.keybind(32, "a"); // Aボタンとしてスペースキー(32)を設定
        game.pushScene(createStartScene());
    };
    // 傾きセンサーを設定
    // 許可の要否や requestPermission() の結果はブラウザによって異なるため、
    // リスナーは常に登録しておく(許可が必要な環境では、許可されるまでイベントが通知されないだけ)
    window.addEventListener("deviceorientation", function(evt) {
        var x = evt.gamma; // 横方向の傾斜角度
        game.input.analogX = x;
    }, false);
    // iOS13以降は requestPermission() で許可を得ないとイベントが通知されない。
    // requestPermission() は存在しないブラウザもあるため、存在する場合のみ呼び出す。
    // また、ユーザー操作(タップ)のイベント処理中に呼び出さないと拒否される
    var orientationPermissionRequested = false;
    var requestOrientationPermission = function() {
        if (orientationPermissionRequested) {
            return;
        }
        if (!window.DeviceOrientationEvent ||
                typeof DeviceOrientationEvent.requestPermission !== 'function') {
            return;
        }
        orientationPermissionRequested = true;
        DeviceOrientationEvent.requestPermission().then(function(state) {
            if (state !== 'granted') {
                console.warn('傾きセンサーの利用が許可されませんでした', state);
            }
        }).catch(function(err) {
            // ユーザー操作外での呼び出し等で失敗した場合は、次回タップ時に再要求する
            orientationPermissionRequested = false;
            console.warn('傾きセンサーの許可要求に失敗しました', err);
        });
    };
    game.start();
};
