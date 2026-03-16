'use client';

import { useEffect, useRef, useState } from 'react';

export default function PeruBoxingGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  useEffect(() => {
    if (!gameStarted || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    
    // Game state
    const keys: { [key: string]: boolean } = {};
    
    class Fighter {
      x: number;
      y: number;
      width: number;
      height: number;
      health: number;
      maxHealth: number;
      color: string;
      name: string;
      velocityX: number;
      velocityY: number;
      punching: boolean;
      punchCooldown: number;
      facingRight: boolean;

      constructor(x: number, y: number, color: string, name: string) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 80;
        this.health = 100;
        this.maxHealth = 100;
        this.color = color;
        this.name = name;
        this.velocityX = 0;
        this.velocityY = 0;
        this.punching = false;
        this.punchCooldown = 0;
        this.facingRight = true;
      }

      draw() {
        // Body
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Head
        ctx.fillStyle = '#ffdbac';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y - 15, 20, 0, Math.PI * 2);
        ctx.fill();
        
        // Boxing gloves
        if (this.punching) {
          ctx.fillStyle = '#ff0000';
          const gloveX = this.facingRight ? this.x + this.width : this.x - 30;
          ctx.fillRect(gloveX, this.y + 20, 30, 20);
        }

        // Name tag
        ctx.fillStyle = '#000';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.name, this.x + this.width / 2, this.y - 40);
      }

      update() {
        this.x += this.velocityX;
        this.y += this.velocityY;

        // Boundaries
        if (this.x < 0) this.x = 0;
        if (this.x > canvas.width - this.width) this.x = canvas.width - this.width;
        if (this.y < 0) this.y = 0;
        if (this.y > canvas.height - this.height) this.y = canvas.height - this.height;

        // Friction
        this.velocityX *= 0.85;
        this.velocityY *= 0.85;

        if (this.punchCooldown > 0) this.punchCooldown--;
        if (this.punchCooldown === 0) this.punching = false;
      }

      punch() {
        if (this.punchCooldown === 0) {
          this.punching = true;
          this.punchCooldown = 20;
        }
      }

      getPunchBox() {
        if (!this.punching) return null;
        const punchX = this.facingRight ? this.x + this.width : this.x - 30;
        return {
          x: punchX,
          y: this.y + 20,
          width: 30,
          height: 20
        };
      }

      checkHit(other: Fighter) {
        const punchBox = this.getPunchBox();
        if (!punchBox) return false;

        return (
          punchBox.x < other.x + other.width &&
          punchBox.x + punchBox.width > other.x &&
          punchBox.y < other.y + other.height &&
          punchBox.y + punchBox.height > other.y
        );
      }
    }

    // Initialize fighters
    const player = new Fighter(100, 300, '#0066cc', 'Pedro Castillo');
    const opponent = new Fighter(700, 300, '#cc0000', 'Keiko Fujimori');
    opponent.facingRight = false;

    let lastHitTime = 0;

    // Controls
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // AI for opponent
    function updateAI() {
      const distX = player.x - opponent.x;
      const distY = player.y - opponent.y;
      const distance = Math.sqrt(distX * distX + distY * distY);

      // Move towards player
      if (distance > 100) {
        opponent.velocityX += distX > 0 ? 1 : -1;
        opponent.velocityY += distY > 0 ? 0.5 : -0.5;
      } else if (distance > 60) {
        // Circle around
        opponent.velocityY += distY > 0 ? 1 : -1;
      }

      // Punch if close
      if (distance < 80 && Math.random() > 0.97) {
        opponent.punch();
      }

      // Update facing direction
      opponent.facingRight = distX > 0;
    }

    // Game loop
    function gameLoop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw ring
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 5;
      ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

      // Player controls
      if (keys['w']) player.velocityY -= 1;
      if (keys['s']) player.velocityY += 1;
      if (keys['a']) {
        player.velocityX -= 1;
        player.facingRight = false;
      }
      if (keys['d']) {
        player.velocityX += 1;
        player.facingRight = true;
      }
      if (keys[' ']) player.punch();

      // Update AI
      updateAI();

      // Update fighters
      player.update();
      opponent.update();

      // Check hits
      const now = Date.now();
      if (player.checkHit(opponent) && now - lastHitTime > 200) {
        opponent.health -= 5;
        lastHitTime = now;
      }
      if (opponent.checkHit(player) && now - lastHitTime > 200) {
        player.health -= 5;
        lastHitTime = now;
      }

      // Draw fighters
      player.draw();
      opponent.draw();

      // Draw health bars
      const barWidth = 200;
      const barHeight = 20;
      
      // Player health
      ctx.fillStyle = '#333';
      ctx.fillRect(50, 50, barWidth, barHeight);
      ctx.fillStyle = player.health > 30 ? '#00ff00' : '#ff0000';
      ctx.fillRect(50, 50, (player.health / player.maxHealth) * barWidth, barHeight);
      ctx.strokeStyle = '#fff';
      ctx.strokeRect(50, 50, barWidth, barHeight);

      // Opponent health
      ctx.fillStyle = '#333';
      ctx.fillRect(canvas.width - 250, 50, barWidth, barHeight);
      ctx.fillStyle = opponent.health > 30 ? '#00ff00' : '#ff0000';
      ctx.fillRect(canvas.width - 250, 50, (opponent.health / opponent.maxHealth) * barWidth, barHeight);
      ctx.strokeStyle = '#fff';
      ctx.strokeRect(canvas.width - 250, 50, barWidth, barHeight);

      // Check winner
      if (player.health <= 0) {
        setWinner(opponent.name);
        return;
      }
      if (opponent.health <= 0) {
        setWinner(player.name);
        return;
      }

      requestAnimationFrame(gameLoop);
    }

    gameLoop();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameStarted]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-bold text-white mb-2">🥊 Peru Political Boxing 🇵🇪</h1>
      <p className="text-gray-300 mb-6">The Ultimate Political Showdown!</p>

      {!gameStarted && !winner && (
        <div className="text-center bg-gray-800 p-8 rounded-lg border-2 border-yellow-500">
          <h2 className="text-2xl text-white mb-4">How to Play</h2>
          <div className="text-left text-gray-300 mb-6 space-y-2">
            <p>🎮 <strong>W/A/S/D</strong> - Move your fighter</p>
            <p>👊 <strong>SPACE</strong> - Punch</p>
            <p>🎯 Goal: Reduce opponent's health to zero!</p>
          </div>
          <button
            onClick={() => setGameStarted(true)}
            className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-8 rounded-lg text-xl transition-colors"
          >
            Start Fight!
          </button>
        </div>
      )}

      {gameStarted && !winner && (
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={900}
            height={500}
            className="border-4 border-yellow-500 rounded-lg bg-blue-900"
          />
          <div className="mt-4 text-center text-gray-400 text-sm">
            Use W/A/S/D to move, SPACE to punch
          </div>
        </div>
      )}

      {winner && (
        <div className="text-center bg-gray-800 p-8 rounded-lg border-4 border-yellow-500">
          <h2 className="text-4xl text-yellow-400 mb-4">🏆 {winner} Wins! 🏆</h2>
          <p className="text-gray-300 mb-6">The champion of Peru!</p>
          <button
            onClick={() => {
              setWinner(null);
              setGameStarted(false);
            }}
            className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-8 rounded-lg text-xl transition-colors"
          >
            Fight Again!
          </button>
        </div>
      )}
    </div>
  );
}
