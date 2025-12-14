// Modern Portfolio Script with GSAP and Advanced Interactions

// Initialize all functions
function initializeAll() {
    console.log('Initializing modern portfolio...');
    setupParticles();
    setupTypewriter();
    setupFloatingNav();
    setupScrollAnimations();
    setupProjectCards();
    setupSkillsRadar();
    setupCertificateGallery();
    setupLanguageBars();
    setupContactForm();
    setupThemeToggle();
    setupPreloader();
}

// Particles Setup
function setupParticles() {
    if (typeof particlesJS !== 'undefined') {
        const particlesConfig = {
            "particles": {
                "number": {
                    "value": 120,
                    "density": {
                        "enable": true,
                        "value_area": 1000
                    }
                },
                "color": {
                    "value": ["#007bff", "#00ff00", "#ffffff"]
                },
                "shape": {
                    "type": ["circle", "triangle", "star"],
                    "stroke": {
                        "width": 2,
                        "color": "#007bff"
                    }
                },
                "opacity": {
                    "value": 0.8,
                    "random": true,
                    "anim": {
                        "enable": true,
                        "speed": 1.5,
                        "opacity_min": 0.1,
                        "sync": false
                    }
                },
                "size": {
                    "value": 5,
                    "random": true,
                    "anim": {
                        "enable": true,
                        "speed": 3,
                        "size_min": 1,
                        "sync": false
                    }
                },
                "line_linked": {
                    "enable": true,
                    "distance": 150,
                    "color": "#007bff",
                    "opacity": 0.4,
                    "width": 2
                },
                "move": {
                    "enable": true,
                    "speed": 4,
                    "direction": "none",
                    "random": true,
                    "straight": false,
                    "out_mode": "bounce",
                    "bounce": true,
                    "attract": {
                        "enable": true,
                        "rotateX": 600,
                        "rotateY": 1200
                    }
                }
            },
            "interactivity": {
                "detect_on": "canvas",
                "events": {
                    "onhover": {
                        "enable": true,
                        "mode": ["repulse", "bubble"]
                    },
                    "onclick": {
                        "enable": true,
                        "mode": "push"
                    },
                    "resize": true
                },
                "modes": {
                    "grab": {
                        "distance": 400,
                        "line_linked": {
                            "opacity": 1
                        }
                    },
                    "bubble": {
                        "distance": 400,
                        "size": 50,
                        "duration": 2,
                        "opacity": 8,
                        "speed": 3
                    },
                    "repulse": {
                        "distance": 250,
                        "duration": 0.4
                    },
                    "push": {
                        "particles_nb": 6
                    },
                    "remove": {
                        "particles_nb": 2
                    }
                }
            },
            "retina_detect": true
        };

        particlesJS('particles-js', particlesConfig, () => {
            console.log('Particles loaded successfully');
        });
    }
}

// Typewriter Effect
function setupTypewriter() {
    const nameElement = document.getElementById('name');
    const titleElement = document.getElementById('title');
    const quoteElement = document.querySelector('#hero p:nth-child(3)');

    if (nameElement && titleElement && quoteElement) {
        typeWriter(nameElement, "TINA Djara Olivier", 0);
        setTimeout(() => typeWriter(titleElement, "Data Scientist | Python Developer", 0), 2000);
        setTimeout(() => typeWriter(quoteElement, "Building intelligent solutions for tomorrow's challenges", 0), 4000);
    }
}

function typeWriter(element, text, i) {
    if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        setTimeout(() => typeWriter(element, text, i), 50);
    }
}

// Floating Navigation
function setupFloatingNav() {
    const navLinks = document.querySelectorAll('.floating-nav .nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// GSAP Scroll Animations
function setupScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero animations
    gsap.from('#hero img', {opacity: 0, scale: 0.8, duration: 1, delay: 0.5});
    gsap.from('#hero h1', {opacity: 0, y: 50, duration: 1, delay: 0.7});
    gsap.from('#hero p', {opacity: 0, y: 30, duration: 0.8, delay: 1, stagger: 0.2});
    gsap.from('.stat-card', {opacity: 0, scale: 0.8, duration: 0.6, delay: 1.5, stagger: 0.2});

    // Timeline animations
    gsap.utils.toArray('.timeline-item').forEach((item, i) => {
        gsap.from(item, {
            scrollTrigger: { trigger: item, start: 'top 80%' },
            opacity: 0, x: -50, duration: 0.8, delay: i * 0.1
        });
    });

    // Section animations
    gsap.utils.toArray('section > div > h2').forEach(title => {
        gsap.from(title, {
            scrollTrigger: { trigger: title, start: 'top 85%' },
            opacity: 0, y: 30, duration: 0.6
        });
    });
}

// 3D Project Cards
function setupProjectCards() {
    const cards = document.querySelectorAll('.project-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            gsap.to(card, {rotationY: 5, scale: 1.05, duration: 0.3});
        });
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {rotationY: 0, scale: 1, duration: 0.3});
        });
    });
}

// Skills Radar Chart
function setupSkillsRadar() {
    const ctx = document.getElementById('skillsRadar');
    if (ctx && !window.skillsChart) {
        window.skillsChart = new Chart(ctx.getContext('2d'), {
            type: 'radar',
            data: {
                labels: ['Python', 'ML/DL', 'Big Data', 'SQL', 'Visualization', 'Soft Skills'],
                datasets: [{
                    label: 'Proficiency',
                    data: [95, 85, 75, 85, 80, 80],
                    borderColor: '#007bff',
                    backgroundColor: 'rgba(0, 123, 255, 0.2)',
                    borderWidth: 2,
                    pointBackgroundColor: '#007bff',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#007bff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100,
                        ticks: { stepSize: 20 },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
                        pointLabels: { color: '#e0e0e0' }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }
}

// Certificate Gallery
function setupCertificateGallery() {
    const certButtons = document.querySelectorAll('.view-cert');
    const modal = document.getElementById('certModal');
    const iframe = document.getElementById('certFrame');

    certButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const certPath = btn.getAttribute('data-cert');
            iframe.src = certPath;
            modal.classList.remove('hidden');
            gsap.from(modal, {opacity: 0, scale: 0.8, duration: 0.3});
        });
    });

    // Close modal
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.add('hidden');
        }
    });
}

// Animated Language Bars
function setupLanguageBars() {
    const languageCards = document.querySelectorAll('.language-card');
    languageCards.forEach(card => {
        gsap.from(card, {
            scrollTrigger: { trigger: card, start: 'top 85%' },
            opacity: 0, y: 30, duration: 0.6
        });
    });
}

// Contact Form
function setupContactForm() {
    const form = document.querySelector('#contact form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;

            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    body: formData
                });

                if (response.ok) {
                    gsap.to(form, {opacity: 0, duration: 0.3, onComplete: () => {
                        form.innerHTML = '<p class="text-green-400 text-center text-xl">Message sent successfully!</p>';
                        gsap.to(form, {opacity: 1, duration: 0.3});
                    }});
                } else {
                    throw new Error('Failed to send message');
                }
            } catch (error) {
                submitBtn.textContent = 'Error - Try Again';
                setTimeout(() => {
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                }, 2000);
            }
        });
    }
}

// Theme Toggle
function setupThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const body = document.body;
            const currentTheme = body.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            body.setAttribute('data-theme', newTheme);

            const icon = themeToggle.querySelector('i');
            icon.className = newTheme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';

            // Animate theme change
            gsap.to(body, {opacity: 0.8, duration: 0.2, yoyo: true, repeat: 1});
        });
    }
}

// Preloader
function setupPreloader() {
    window.addEventListener('load', () => {
        const preloader = document.getElementById('preloader');
        if (preloader) {
            gsap.to(preloader, {
                opacity: 0,
                duration: 0.5,
                onComplete: () => preloader.style.display = 'none'
            });
        }
    });
}

document.addEventListener('DOMContentLoaded', initializeAll);
