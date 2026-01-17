// Product Data
const products = [
    {
        id: 1,
        type: 'cozy',
        name: 'Cozy Lamp Classic',
        price: 45,
        material: 'PLA',
        dimensions: '20×20×25cm',
        description: 'Soft, organic forms meet warm illumination. The Cozy Lamp features flowing curves that diffuse light gently, creating an intimate atmosphere perfect for reading corners and bedside tables.',
        colors: ['#f5ebe1', '#e8d5c4', '#c9a882']
    },
    {
        id: 2,
        type: 'cozy',
        name: 'Cozy Lamp Mini',
        price: 30,
        material: 'PLA',
        dimensions: '20×20×18cm',
        description: 'A compact version of our signature Cozy design. Ideal for smaller spaces where you want warmth without overwhelming the surface area.',
        colors: ['#f5ebe1', '#c9a882', '#4a3f35']
    },
    {
        id: 3,
        type: 'bau',
        name: 'Bau Lamp Geometric',
        price: 65,
        material: 'PETG',
        dimensions: '20×20×30cm',
        description: 'Inspired by Bauhaus principles—clean lines, geometric precision, and functional beauty. The angular facets create dynamic shadow play throughout the day.',
        colors: ['#1a1512', '#f5ebe1', '#c9a882']
    },
    {
        id: 4,
        type: 'bau',
        name: 'Bau Lamp Modernist',
        price: 70,
        material: 'PETG',
        dimensions: '20×20×28cm',
        description: 'Architectural in spirit, this piece celebrates negative space and structural elegance. Perfect for contemporary interiors that value form as function.',
        colors: ['#2d2520', '#f5ebe1', '#e8d5c4']
    },
    {
        id: 5,
        type: 'grid',
        name: 'Grid Lamp Parametric',
        price: 55,
        material: 'PLA',
        dimensions: '20×20×22cm',
        description: 'Computational design meets handcrafted precision. The parametric grid structure filters light into mesmerizing patterns, transforming walls into canvases.',
        colors: ['#f5ebe1', '#c9a882', '#4a3f35']
    },
    {
        id: 6,
        type: 'grid',
        name: 'Grid Lamp Hexagon',
        price: 60,
        material: 'PETG',
        dimensions: '20×20×24cm',
        description: 'Nature-inspired tessellation creates a honeycomb effect. Each hexagonal cell amplifies light uniquely, creating depth and visual intrigue.',
        colors: ['#e8d5c4', '#c9a882', '#2d2520']
    }
];

// WebGL Setup
const canvas = document.getElementById('webgl-canvas');
const fallback = document.getElementById('fallback');

let scene, camera, renderer, mesh;
let isWebGLAvailable = true;

const vertexShader = `
    varying vec2 vUv;
    varying vec3 vPosition;
    
    void main() {
        vUv = uv;
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const fragmentShader = `
    uniform float uTime;
    uniform vec2 uResolution;
    varying vec2 vUv;
    varying vec3 vPosition;
    
    float random(vec2 st) {
        return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
    }
    
    float noise(vec2 st) {
        vec2 i = floor(st);
        vec2 f = fract(st);
        float a = random(i);
        float b = random(i + vec2(1.0, 0.0));
        float c = random(i + vec2(0.0, 1.0));
        float d = random(i + vec2(1.0, 1.0));
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
    }
    
    float dither(vec2 uv, float brightness) {
        float pattern = mod(uv.x * 4.0, 1.0) * mod(uv.y * 4.0, 1.0);
        return step(pattern, brightness);
    }
    
    void main() {
        vec2 uv = vUv;
        vec2 st = gl_FragCoord.xy / uResolution.xy;
        
        float n1 = noise(uv * 3.0 + uTime * 0.05);
        float n2 = noise(uv * 6.0 - uTime * 0.03);
        float n3 = noise(uv * 12.0 + uTime * 0.02);
        
        float combined = n1 * 0.5 + n2 * 0.3 + n3 * 0.2;
        float gradient = smoothstep(0.0, 1.5, vPosition.y + 0.5);
        
        vec3 darkCoffee = vec3(0.102, 0.082, 0.071);
        vec3 medCoffee = vec3(0.176, 0.145, 0.125);
        vec3 warmCoffee = vec3(0.290, 0.247, 0.208);
        vec3 accent = vec3(0.788, 0.659, 0.510);
        
        vec3 color1 = mix(darkCoffee, medCoffee, gradient);
        vec3 color2 = mix(medCoffee, warmCoffee, combined);
        vec3 finalColor = mix(color1, color2, n1);
        
        float highlight = smoothstep(0.7, 1.0, combined);
        finalColor = mix(finalColor, accent, highlight * 0.15);
        
        float ditherAmount = dither(st * 200.0, combined);
        finalColor += (ditherAmount - 0.5) * 0.02;
        
        float grain = random(st + uTime * 0.01) * 0.03;
        finalColor += grain;
        
        gl_FragColor = vec4(finalColor, 1.0);
    }
`;

function initWebGL() {
    try {
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 2;
        
        renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        const geometry = new THREE.PlaneGeometry(4, 4, 32, 32);
        const material = new THREE.ShaderMaterial({
            vertexShader: vertexShader,
            fragmentShader: fragmentShader,
            uniforms: {
                uTime: { value: 0 },
                uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
            }
        });
        
        mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);
        animate();
    } catch (error) {
        console.error('WebGL initialization failed:', error);
        isWebGLAvailable = false;
        fallback.classList.add('active');
    }
}

function animate() {
    if (!isWebGLAvailable) return;
    requestAnimationFrame(animate);
    if (mesh && mesh.material.uniforms) {
        mesh.material.uniforms.uTime.value += 0.01;
    }
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    if (!isWebGLAvailable) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (mesh && mesh.material.uniforms) {
        mesh.material.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    }
});

// Product Rendering
function createProductVisual(type) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.style.width = '100%';
    svg.style.height = '100%';
    
    if (type === 'cozy') {
        // Organic, flowing shape
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M100,30 Q130,50 130,80 Q130,110 110,130 Q90,150 70,130 Q50,110 50,80 Q50,50 70,30 Q85,20 100,30 Z');
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', '#c9a882');
        path.setAttribute('stroke-width', '1.5');
        svg.appendChild(path);
        
        const inner = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        inner.setAttribute('cx', '90');
        inner.setAttribute('cy', '90');
        inner.setAttribute('r', '25');
        inner.setAttribute('fill', 'rgba(201, 168, 130, 0.1)');
        inner.setAttribute('stroke', '#e8d5c4');
        inner.setAttribute('stroke-width', '1');
        svg.appendChild(inner);
    } else if (type === 'bau') {
        // Geometric, angular
        const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        polygon.setAttribute('points', '100,40 140,80 140,120 100,160 60,120 60,80');
        polygon.setAttribute('fill', 'none');
        polygon.setAttribute('stroke', '#c9a882');
        polygon.setAttribute('stroke-width', '1.5');
        svg.appendChild(polygon);
        
        const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line1.setAttribute('x1', '100');
        line1.setAttribute('y1', '40');
        line1.setAttribute('x2', '100');
        line1.setAttribute('y2', '160');
        line1.setAttribute('stroke', '#e8d5c4');
        line1.setAttribute('stroke-width', '1');
        svg.appendChild(line1);
        
        const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line2.setAttribute('x1', '60');
        line2.setAttribute('y1', '80');
        line2.setAttribute('x2', '140');
        line2.setAttribute('y2', '120');
        line2.setAttribute('stroke', '#e8d5c4');
        line2.setAttribute('stroke-width', '1');
        svg.appendChild(line2);
    } else if (type === 'grid') {
        // Grid pattern
        for (let i = 0; i < 5; i++) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', 50 + i * 25);
            line.setAttribute('y1', '50');
            line.setAttribute('x2', 50 + i * 25);
            line.setAttribute('y2', '150');
            line.setAttribute('stroke', '#c9a882');
            line.setAttribute('stroke-width', '1');
            svg.appendChild(line);
        }
        
        for (let i = 0; i < 5; i++) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', '50');
            line.setAttribute('y1', 50 + i * 25);
            line.setAttribute('x2', '150');
            line.setAttribute('y2', 50 + i * 25);
            line.setAttribute('stroke', '#c9a882');
            line.setAttribute('stroke-width', '1');
            svg.appendChild(line);
        }
        
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', '100');
        circle.setAttribute('cy', '100');
        circle.setAttribute('r', '30');
        circle.setAttribute('fill', 'rgba(201, 168, 130, 0.1)');
        circle.setAttribute('stroke', '#e8d5c4');
        circle.setAttribute('stroke-width', '1.5');
        svg.appendChild(circle);
    }
    
    return svg;
}

function renderProducts(filter = 'all') {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';
    
    const filtered = filter === 'all' ? products : products.filter(p => p.type === filter);
    
    filtered.forEach((product, index) => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.setAttribute('data-type', product.type);
        
        const imageDiv = document.createElement('div');
        imageDiv.className = 'product-image';
        
        const visualDiv = document.createElement('div');
        visualDiv.className = 'product-visual';
        visualDiv.appendChild(createProductVisual(product.type));
        imageDiv.appendChild(visualDiv);
        
        const info = document.createElement('div');
        info.className = 'product-info';
        
        info.innerHTML = `
            <div class="product-type">${product.type.charAt(0).toUpperCase() + product.type.slice(1)} Series</div>
            <h3 class="product-name">${product.name}</h3>
            <p class="product-price">$${product.price}</p>
        `;
        
        card.appendChild(imageDiv);
        card.appendChild(info);
        grid.appendChild(card);
        
        // Animate in
        setTimeout(() => {
            card.classList.add('visible');
        }, index * 100);
        
        // Click handler
        card.addEventListener('click', () => openModal(product));
    });
}

// Modal
function openModal(product) {
    const modal = document.getElementById('productModal');
    const modalImage = document.getElementById('modalImage');
    
    modalImage.innerHTML = '';
    modalImage.appendChild(createProductVisual(product.type));
    
    document.getElementById('modalTitle').textContent = product.name;
    document.getElementById('modalPrice').textContent = `$${product.price}`;
    document.getElementById('modalDescription').textContent = product.description;
    document.getElementById('modalMaterial').textContent = product.material;
    document.getElementById('modalDimensions').textContent = product.dimensions;
    
    const colorsDiv = document.getElementById('modalColors');
    colorsDiv.innerHTML = '';
    product.colors.forEach(color => {
        const swatch = document.createElement('div');
        swatch.className = 'color-swatch';
        swatch.style.background = color;
        colorsDiv.appendChild(swatch);
    });
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('productModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// Filter functionality
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderProducts(btn.getAttribute('data-filter'));
    });
});

// Modal close handlers
document.querySelector('.modal-close').addEventListener('click', closeModal);
document.querySelector('.modal-overlay').addEventListener('click', closeModal);

// Contact form
document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you for your message! We\'ll get back to you within 24 hours.');
    e.target.reset();
});

// Inquiry button
document.querySelector('.inquiry-button').addEventListener('click', () => {
    closeModal();
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
});

// Smooth scroll for nav
document.querySelectorAll('.nav a').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// GSAP Animations
gsap.registerPlugin(ScrollTrigger);

function initAnimations() {
    const heroLines = document.querySelectorAll('.hero-line');
    gsap.from(heroLines, {
        y: 100,
        opacity: 0,
        duration: 1.2,
        stagger: 0.15,
        ease: 'power3.out',
        delay: 0.3
    });
    
    gsap.from('.hero-subtitle', {
        y: 30,
        opacity: 0,
        duration: 1,
        delay: 1,
        ease: 'power2.out'
    });
    
    gsap.from('.cta-button', {
        y: 20,
        opacity: 0,
        duration: 0.8,
        delay: 1.3,
        ease: 'power2.out'
    });
    
    const features = document.querySelectorAll('.feature');
    features.forEach((feature) => {
        gsap.to(feature, {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: feature,
                start: 'top 80%',
                end: 'bottom 20%',
                toggleActions: 'play none none reverse'
            }
        });
    });
    
    gsap.from('.section-title', {
        opacity: 0,
        y: 50,
        duration: 1,
        scrollTrigger: {
            trigger: '.collection-section',
            start: 'top 70%'
        }
    });
    
    if (isWebGLAvailable && camera) {
        gsap.to(camera.position, {
            z: 2.5,
            scrollTrigger: {
                trigger: 'body',
                start: 'top top',
                end: 'bottom bottom',
                scrub: 1
            }
        });
    }
}

// Initialize
if (window.WebGLRenderingContext) {
    initWebGL();
} else {
    isWebGLAvailable = false;
    fallback.classList.add('active');
}

window.addEventListener('load', () => {
    renderProducts();
    initAnimations();
});