// Interactive Network Topology Background
// Renders dynamic particle network representing network nodes, packets, and connections.

class NetworkTopology {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.nodes = [];
        this.mouse = { x: null, y: null, radius: 180 };
        this.maxNodes = 60;
        this.connectionDistance = 120;
        this.init();
    }

    init() {
        this.resizeCanvas();
        this.createNodes();
        
        window.addEventListener('resize', () => this.resizeCanvas());
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        window.addEventListener('mouseleave', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });

        this.animate();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        // Adjust node count based on screen size
        if (window.innerWidth < 768) {
            this.maxNodes = 25;
            this.connectionDistance = 90;
        } else {
            this.maxNodes = 65;
            this.connectionDistance = 130;
        }
        this.createNodes();
    }

    createNodes() {
        this.nodes = [];
        for (let i = 0; i < this.maxNodes; i++) {
            const size = Math.random() * 2 + 1.5;
            this.nodes.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.6,
                vy: (Math.random() - 0.5) * 0.6,
                radius: size,
                color: i % 5 === 0 ? 'rgba(0, 242, 254, 0.8)' : 'rgba(0, 102, 204, 0.6)', // Teal nodes represent active route centers
                pulse: Math.random() * Math.PI,
                pulseSpeed: 0.02 + Math.random() * 0.03
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update & Draw Nodes
        this.nodes.forEach(node => {
            // Update node position
            node.x += node.vx;
            node.y += node.vy;

            // Bounce off boundaries
            if (node.x < 0 || node.x > this.canvas.width) node.vx *= -1;
            if (node.y < 0 || node.y > this.canvas.height) node.vy *= -1;

            // Keep within canvas
            node.x = Math.max(0, Math.min(this.canvas.width, node.x));
            node.y = Math.max(0, Math.min(this.canvas.height, node.y));

            // Pull slightly towards mouse to simulate routing path
            if (this.mouse.x !== null) {
                const dx = this.mouse.x - node.x;
                const dy = this.mouse.y - node.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < this.mouse.radius) {
                    const force = (this.mouse.radius - dist) / this.mouse.radius;
                    node.x += (dx / dist) * force * 0.3;
                    node.y += (dy / dist) * force * 0.3;
                }
            }

            // Draw Node with glowing pulse
            node.pulse += node.pulseSpeed;
            const glow = node.radius + Math.sin(node.pulse) * 1.5;
            
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, glow, 0, Math.PI * 2);
            this.ctx.fillStyle = node.color;
            this.ctx.shadowBlur = node.color.includes('242') ? 8 : 0;
            this.ctx.shadowColor = 'rgba(0, 242, 254, 0.8)';
            this.ctx.fill();
            this.ctx.shadowBlur = 0; // Reset shadow
        });

        // Draw Links (Lines)
        for (let i = 0; i < this.nodes.length; i++) {
            for (let j = i + 1; j < this.nodes.length; j++) {
                const n1 = this.nodes[i];
                const n2 = this.nodes[j];
                const dx = n1.x - n2.x;
                const dy = n1.y - n2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < this.connectionDistance) {
                    const alpha = (1 - (dist / this.connectionDistance)) * 0.25;
                    this.ctx.beginPath();
                    this.ctx.moveTo(n1.x, n1.y);
                    this.ctx.lineTo(n2.x, n2.y);
                    
                    // Create gradient for lines connecting blue and teal nodes
                    const grad = this.ctx.createLinearGradient(n1.x, n1.y, n2.x, n2.y);
                    grad.addColorStop(0, n1.color.replace(/[\d.]+\)$/, `${alpha})`));
                    grad.addColorStop(1, n2.color.replace(/[\d.]+\)$/, `${alpha})`));
                    
                    this.ctx.strokeStyle = grad;
                    this.ctx.lineWidth = (1 - (dist / this.connectionDistance)) * 1.2;
                    this.ctx.stroke();
                }
            }

            // Draw link to mouse cursor
            if (this.mouse.x !== null) {
                const node = this.nodes[i];
                const dx = node.x - this.mouse.x;
                const dy = node.y - this.mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < this.mouse.radius) {
                    const alpha = (1 - (dist / this.mouse.radius)) * 0.35;
                    this.ctx.beginPath();
                    this.ctx.moveTo(node.x, node.y);
                    this.ctx.lineTo(this.mouse.x, this.mouse.y);
                    this.ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
                    this.ctx.lineWidth = (1 - (dist / this.mouse.radius)) * 1.5;
                    this.ctx.stroke();

                    // Optional data packet visual along the line
                    if (Math.random() < 0.05) {
                        this.ctx.beginPath();
                        const ratio = Math.random();
                        const px = node.x + (this.mouse.x - node.x) * ratio;
                        const py = node.y + (this.mouse.y - node.y) * ratio;
                        this.ctx.arc(px, py, 2.5, 0, Math.PI * 2);
                        this.ctx.fillStyle = '#ffffff';
                        this.ctx.shadowBlur = 6;
                        this.ctx.shadowColor = '#00f2fe';
                        this.ctx.fill();
                        this.ctx.shadowBlur = 0;
                    }
                }
            }
        }

        requestAnimationFrame(() => this.animate());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new NetworkTopology('network-canvas');
});
