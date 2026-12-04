/**
 * Ahmed Hannan — Personal Portfolio Interactive Scripts
 * Architectural Matte Aesthetic & 3D Tensor Manifold Simulation
 */

document.addEventListener('DOMContentLoaded', () => {
  initTensorMeshCanvas();
  initCardSpotlight();
  initScrollReveal();
  initTypewriter();
  initStatsCounter();
  initCategoryFilter();
  initNavbarScrollSpy();
  initMobileMenu();
  initEmailCopy();
  initSmoothScroll();
  initRepoSearch();
  initAllReposSearch();
  initGitHubReposSync();
  initCvViewer();
});

/* ==========================================================================
   1. 3D TENSOR MANIFOLD / TOPOLOGICAL WAVE SIMULATION
   Mathematical perspective-projected grid with harmonic elevation & mouse ripples
   ========================================================================== */
function initTensorMeshCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height, dpr;
  let animationFrameId;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    width = canvas.parentElement.offsetWidth;
    height = canvas.parentElement.offsetHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  // 3D Grid Parameters
  const cols = Math.min(Math.floor(width / 34), 48);
  const rows = 26;
  const gridWidth = Math.max(width * 1.35, 1200);
  const gridDepth = 900;
  const spacingX = gridWidth / (cols - 1);
  const spacingZ = gridDepth / (rows - 1);

  // Perspective Camera
  const focalLength = 550;
  const cameraY = -220; // Elevated camera looking down
  const cameraTilt = 0.42; // Pitch angle in radians
  const cosTilt = Math.cos(cameraTilt);
  const sinTilt = Math.sin(cameraTilt);

  // Mouse interaction state
  const mouse = {
    x: width * 0.5,
    y: height * 0.4,
    targetX: width * 0.5,
    targetY: height * 0.4,
    active: false,
    radius: 280,
  };

  const heroSection = document.getElementById('hero');
  if (heroSection) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      mouse.targetX = e.clientX - rect.left;
      mouse.targetY = e.clientY - rect.top;
      mouse.active = true;
    });

    heroSection.addEventListener('mouseleave', () => {
      mouse.active = false;
    });
  }

  let time = 0;

  function animate() {
    time += 0.016;

    // Smooth mouse interpolation
    mouse.x += (mouse.targetX - mouse.x) * 0.08;
    mouse.y += (mouse.targetY - mouse.y) * 0.08;

    ctx.clearRect(0, 0, width, height);

    const projectedPoints = [];
    const originX = width * 0.5;
    const originY = height * 0.48;

    // Compute 3D coordinates and perspective projection
    for (let r = 0; r < rows; r++) {
      projectedPoints[r] = [];
      const baseZ = r * spacingZ + 80;

      for (let c = 0; c < cols; c++) {
        const baseX = (c - (cols - 1) * 0.5) * spacingX;

        // Base harmonic wave equation (representing a high-dimensional loss surface)
        const u = c * 0.22;
        const v = r * 0.24;
        let waveHeight =
          Math.sin(u + time * 0.9) * Math.cos(v + time * 0.7) * 28 +
          Math.sin((u + v) * 0.6 - time * 1.1) * 16 +
          Math.cos(u * 0.5 - time * 0.5) * 10;

        // Interactive mouse gravitational ripple
        if (mouse.active) {
          // Approximate screen-to-world distance
          const screenDx = baseX + originX - mouse.x;
          const screenDy = baseZ * 0.4 + originY - mouse.y;
          const dist2D = Math.sqrt(screenDx * screenDx + screenDy * screenDy);

          if (dist2D < mouse.radius) {
            const influence = (1 - dist2D / mouse.radius);
            const ripple = Math.sin(dist2D * 0.05 - time * 4) * 36 * influence * influence;
            waveHeight -= ripple;
          }
        }

        // Apply camera rotation (pitch tilt around X axis)
        const relY = waveHeight - cameraY;
        const rotY = relY * cosTilt - baseZ * sinTilt;
        const rotZ = relY * sinTilt + baseZ * cosTilt;

        if (rotZ > 10) {
          const scale = focalLength / rotZ;
          const projX = originX + baseX * scale;
          const projY = originY + rotY * scale;

          // Normalized depth factor for shading (0 = far/fade, 1 = near)
          const depthAlpha = Math.max(0, Math.min(1, 1 - (rotZ - 100) / 950));

          projectedPoints[r][c] = {
            x: projX,
            y: projY,
            z: rotZ,
            alpha: depthAlpha,
            wave: waveHeight,
          };
        } else {
          projectedPoints[r][c] = null;
        }
      }
    }

    // Render wireframe grid lines with depth-faded alpha
    ctx.lineWidth = 1;

    // Longitudinal lines (Z-direction)
    for (let c = 0; c < cols; c += 2) {
      ctx.beginPath();
      let started = false;

      for (let r = 0; r < rows; r++) {
        const p = projectedPoints[r][c];
        if (p && p.alpha > 0.02) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }

      const colAlpha = 0.16 * (1 - Math.abs(c - cols * 0.5) / (cols * 0.5));
      ctx.strokeStyle = `rgba(185, 49, 63, ${Math.max(0, colAlpha)})`;
      ctx.stroke();
    }

    // Latitudinal lines (X-direction)
    for (let r = 0; r < rows; r++) {
      ctx.beginPath();
      let started = false;

      for (let c = 0; c < cols; c++) {
        const p = projectedPoints[r][c];
        if (p && p.alpha > 0.02) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }

      // Smooth depth fading
      const rAlpha = (r / rows) * 0.14 + 0.02;
      ctx.strokeStyle = `rgba(255, 255, 255, ${rAlpha})`;
      ctx.stroke();
    }

    // Render tensor node markers at key topological intersections
    for (let r = 2; r < rows; r += 3) {
      for (let c = 2; c < cols; c += 3) {
        const p = projectedPoints[r][c];
        if (p && p.alpha > 0.15) {
          const isCrimsonNode = (r + c) % 6 === 0;
          ctx.beginPath();
          ctx.arc(p.x, p.y, isCrimsonNode ? 2.2 : 1.3, 0, Math.PI * 2);

          if (isCrimsonNode) {
            ctx.fillStyle = `rgba(185, 49, 63, ${p.alpha * 0.85})`;
          } else {
            ctx.fillStyle = `rgba(244, 244, 246, ${p.alpha * 0.5})`;
          }
          ctx.fill();
        }
      }
    }

    animationFrameId = requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   2. CARD MOUSE SPOTLIGHT (Linear / Vercel Matte Lighting)
   ========================================================================== */
function initCardSpotlight() {
  const cards = document.querySelectorAll(
    '.project-card, .repo-dir-card, .timeline-card, .skill-category-card, .cv-card, .contact-channel-card, .contact-form-card'
  );

  cards.forEach((card) => {
    if (card.dataset.spotlightBound === 'true') return;
    card.dataset.spotlightBound = 'true';

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });

    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--mouse-x', '-999px');
      card.style.setProperty('--mouse-y', '-999px');
    });
  });
}

/* ==========================================================================
   3. SCROLL REVEAL ANIMATIONS
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll(
    '.project-card, .repo-dir-card, .timeline-card, .skill-category-card, .cv-card, .contact-channel-card, .contact-form-card'
  );

  revealElements.forEach((el) => {
    el.classList.add('reveal-on-scroll');
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   4. HERO SUBTITLE TYPEWRITER
   ========================================================================== */
function initTypewriter() {
  const el = document.getElementById('typed-text');
  if (!el) return;

  const roles = [
    'Full-Stack Developer',
    'AI & Machine Learning Engineer',
    'Generative Deep Learning Researcher',
    'High-Performance Systems Engineer',
    'Computer Scientist (FAST-NUCES)'
  ];

  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  const typeSpeed = 65;
  const deleteSpeed = 30;
  const pauseEnd = 1800;

  function type() {
    const currentRole = roles[roleIdx];

    if (!isDeleting) {
      charIdx++;
      el.textContent = currentRole.substring(0, charIdx);
      if (charIdx === currentRole.length) {
        isDeleting = true;
        setTimeout(type, pauseEnd);
        return;
      }
      setTimeout(type, typeSpeed);
    } else {
      charIdx--;
      el.textContent = currentRole.substring(0, charIdx);
      if (charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        setTimeout(type, 300);
        return;
      }
      setTimeout(type, deleteSpeed);
    }
  }

  type();
}

/* ==========================================================================
   5. HERO STATS COUNTER ANIMATION
   ========================================================================== */
function initStatsCounter() {
  const statNumbers = document.querySelectorAll('.stat-number');
  if (!statNumbers.length) return;

  let animated = false;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          statNumbers.forEach((item) => {
            const target = parseInt(item.getAttribute('data-target'), 10);
            if (isNaN(target)) return;

            const suffix = item.querySelector('span')
              ? item.querySelector('span').outerHTML
              : '';
            const duration = 1200;
            const stepTime = 20;
            const steps = duration / stepTime;
            const increment = target / steps;
            let current = 0;

            const timer = setInterval(() => {
              current += increment;
              if (current >= target) {
                current = target;
                clearInterval(timer);
              }
              item.innerHTML = Math.floor(current) + suffix;
            }, stepTime);
          });
        }
      });
    },
    { threshold: 0.3 }
  );

  const heroSection = document.getElementById('hero');
  if (heroSection) observer.observe(heroSection);
}

/* ==========================================================================
   6. CATEGORY FILTERING FOR PROJECTS
   ========================================================================== */
function initCategoryFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(' ');
        if (filterValue === 'all' || categories.includes(filterValue)) {
          card.classList.remove('hide');
          card.style.opacity = '0';
          card.style.transform = 'translateY(10px)';
          setTimeout(() => {
            card.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 30);
        } else {
          card.classList.add('hide');
        }
      });
    });
  });
}

/* ==========================================================================
   7. NAVBAR SCROLL-SPY & ACTIVE STATE
   ========================================================================== */
function initNavbarScrollSpy() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 100;

    if (window.scrollY > 35) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  });
}

/* ==========================================================================
   8. MOBILE NAVIGATION MENU
   ========================================================================== */
function initMobileMenu() {
  const toggleBtn = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!toggleBtn || !navMenu) return;

  toggleBtn.addEventListener('click', () => {
    navMenu.classList.toggle('open');
    const icon = toggleBtn.querySelector('i');
    if (navMenu.classList.contains('open')) {
      icon.classList.remove('fa-bars');
      icon.classList.add('fa-xmark');
    } else {
      icon.classList.remove('fa-xmark');
      icon.classList.add('fa-bars');
    }
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      const icon = toggleBtn.querySelector('i');
      if (icon) {
        icon.classList.remove('fa-xmark');
        icon.classList.add('fa-bars');
      }
    });
  });
}

/* ==========================================================================
   9. EMAIL COPY TO CLIPBOARD WITH TOAST
   ========================================================================== */
function initEmailCopy() {
  const copyButtons = document.querySelectorAll('.copy-email-btn');
  const email = 'ahmedhanan4@gmail.com';

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      navigator.clipboard.writeText(email).then(() => {
        showToast('Copied ahmedhanan4@gmail.com to clipboard');
      }).catch(() => {
        const textarea = document.createElement('textarea');
        textarea.value = email;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('Copied ahmedhanan4@gmail.com to clipboard');
      });
    });
  });
}

function showToast(message) {
  let toast = document.getElementById('portfolio-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'portfolio-toast';
    toast.className = 'portfolio-toast';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `<i class="fa-solid fa-circle-check"></i><span>${message}</span>`;
  toast.classList.add('visible');

  setTimeout(() => {
    toast.classList.remove('visible');
  }, 3000);
}

/* ==========================================================================
   10. SMOOTH SCROLLING ENHANCEMENT
   ========================================================================== */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const navHeight = 68;
        const targetPos = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight;
        window.scrollTo({
          top: targetPos,
          behavior: 'smooth',
        });
      }
    });
  });
}

/* ==========================================================================
   11. REPOSITORY DIRECTORY SEARCH & LANGUAGE FILTERING
   ========================================================================== */
function initRepoSearch() {
  const searchInput = document.getElementById('repo-search-input');
  const langBtns = document.querySelectorAll('.repo-lang-btn');
  const cards = document.querySelectorAll('.repo-dir-card');
  const countBadge = document.getElementById('repo-count-badge');

  if (!cards.length) return;

  let currentLang = 'all';
  let searchQuery = '';

  function filterRepos() {
    let visibleCount = 0;
    const query = searchQuery.trim().toLowerCase();

    cards.forEach((card) => {
      const cardLang = card.getAttribute('data-lang') || '';
      const cardSearchText =
        (card.getAttribute('data-search') || '') +
        ' ' +
        (card.querySelector('.repo-dir-name')?.textContent || '') +
        ' ' +
        (card.querySelector('.repo-dir-desc')?.textContent || '');

      const matchesLang = currentLang === 'all' || cardLang === currentLang;
      const matchesSearch = !query || cardSearchText.toLowerCase().includes(query);

      if (matchesLang && matchesSearch) {
        card.classList.remove('hide');
        visibleCount++;
      } else {
        card.classList.add('hide');
      }
    });

    if (countBadge) {
      countBadge.textContent = `Showing ${visibleCount} of ${cards.length} repositories`;
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      filterRepos();
    });
  }

  langBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      langBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentLang = btn.getAttribute('data-lang') || 'all';
      filterRepos();
    });
  });
}


window.copyTerminalCmd = function () {
  navigator.clipboard.writeText('curl -sL https://ahmed-hannan.github.io/resume.txt').then(() => {
    showToast('Copied curl command to clipboard');
  }).catch(() => {
    showToast('Copied curl command to clipboard');
  });
};

/* ==========================================================================
   12. INTERACTIVE RESUME SHEET VIEWER CONTROLS
   ========================================================================== */
function initCvViewer() {
  const btns = document.querySelectorAll('.cv-page-btn');
  const sheets = document.querySelectorAll('.cv-sheet-wrapper');
  if (!btns.length || !sheets.length) return;

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const page = btn.getAttribute('data-page');
      sheets.forEach((sheet) => {
        const sheetNum = sheet.getAttribute('data-sheet');
        if (page === 'all' || page === sheetNum) {
          sheet.style.display = 'block';
        } else {
          sheet.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   13. ALL REPOSITORIES SEARCH & LIVE GITHUB API SYNC
   Keeps displayed repository counts and catalog synced with github.com/ahmed-hannan
   ========================================================================== */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function updateLiveRepoCounts(count) {
  if (typeof count !== 'number' || Number.isNaN(count)) return;
  document.querySelectorAll('.live-repo-count').forEach((el) => {
    el.textContent = String(count);
  });
}

function applyAllReposFilter() {
  const grid = document.getElementById('all-repos-grid');
  const searchInput = document.getElementById('all-repos-search');
  const visibleCountEl = document.getElementById('visible-repo-count');
  if (!grid) return;

  const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
  const cards = grid.querySelectorAll('.project-card');
  let visible = 0;

  cards.forEach((card) => {
    const haystack = (
      (card.getAttribute('data-search') || '') +
      ' ' +
      card.textContent
    ).toLowerCase();
    const matches = !query || haystack.includes(query);
    card.classList.toggle('hide', !matches);
    if (matches) visible++;
  });

  if (visibleCountEl) {
    visibleCountEl.textContent = String(visible);
  }
}

function initAllReposSearch() {
  const searchInput = document.getElementById('all-repos-search');
  if (!searchInput) return;
  searchInput.addEventListener('input', applyAllReposFilter);
  applyAllReposFilter();
}

const CURATED_PUBLIC_REPOS = {
  'pose2play': {
    priority: 1,
    category: 'FYP • Computer Vision • VR',
    title: 'Pose2Play: VR Physical Therapy Platform',
    description: 'VR rehabilitation platform combining Unity XR with real-time AI pose detection (YOLOv8 / MediaPipe) for biomechanical tracking and exercise correction via low-latency IPC.',
    stack: 'C#, Unity VR, YOLOv8, PyTorch, Python, Sockets',
    search: 'pose2play fyp computer vision vr c# yolov8 mediapipe unity'
  },
  'multimodal-rag-semantic-search': {
    priority: 2,
    category: 'Multimodal AI • LLMs',
    title: 'Multimodal Document RAG & Semantic Search',
    description: 'Multimodal retrieval pipeline with Vision-Language embeddings and Gemma 3 for financial PDFs, paired with semantic product search on Amazon ESCI using fine-tuned BERT-Tiny.',
    stack: 'Python, Gemma 3, CLIP, FAISS, PyTorch, BERT-Tiny',
    search: 'multimodal-rag-semantic-search ai ml gemma 3 clip faiss bert-tiny esci python jupyter'
  },
  'crag-advanced-rag-pipelines': {
    priority: 3,
    category: 'Evaluation • RAG',
    title: 'CRAG: Multi-Pipeline RAG Benchmark',
    description: 'Advanced RAG pipelines (RAG Fusion, HyDE, CRAG, Graph RAG, RRR) evaluated on the Meta CRAG benchmark with a React and Flask web interface.',
    stack: 'Python, Meta CRAG, FAISS, spaCy NER, Flask, React',
    search: 'crag-advanced-rag-pipelines rag hyde fusion graph python flask react'
  },
  'neural-network-acceleration': {
    priority: 4,
    category: 'HPC • CUDA C++',
    title: 'CUDA Neural Network Kernel Acceleration',
    description: 'Custom CUDA C++ kernels for general matrix multiplication and 2D convolutions using shared-memory tiling and coalesced memory access to accelerate neural network execution.',
    stack: 'CUDA, C++, Shared Memory, NVIDIA Nsight',
    search: 'neural-network-acceleration cuda hpc gpu gemm convolution c++'
  },
  'media-converter': {
    priority: 5,
    category: 'CLI Tool • Python',
    title: 'media-converter: MOV & HEIC Media CLI',
    description: 'Cross-platform command-line tool and Python library for batch converting MOV video files to MP4 and HEIC images to PNG.',
    stack: 'Python, CLI, Media Processing',
    search: 'media-converter python cli mov mp4 heic png ffmpeg'
  },
  'cnn-sequence-autoregressive-models': {
    priority: 6,
    category: 'Generative AI • PyTorch',
    title: 'CNN, Sequence & Autoregressive Models',
    description: 'PyTorch implementations of CIFAR-10 CNN feature map ablations, a word-level Next-Word RNN on Tiny Shakespeare, and PixelCNN/PixelRNN models on CIFAR-10.',
    stack: 'Python, PyTorch, PixelCNN, PixelRNN, CNN',
    search: 'cnn-sequence-autoregressive-models pytorch pixelcnn pixelrnn rnn cifar-10 python'
  },
  'gomatch': {
    priority: 7,
    category: 'Full-Stack • Mobile',
    title: 'GoMatch: Ride-Sharing Mobile App',
    description: 'Cross-platform ride-sharing application built with Flutter, Node.js, Express, and MongoDB featuring driver matching, GPS tracking, and live route coordination.',
    stack: 'Dart, Flutter, Node.js, Express, MongoDB',
    search: 'gomatch flutter dart nodejs express mongodb ride sharing mobile'
  },
  'quizverse': {
    priority: 8,
    category: 'Full-Stack • Web',
    title: 'QuizVerse: Interactive Quiz Platform',
    description: 'Web application for creating, sharing, and participating in quizzes with local and Google OAuth authentication, customizable profiles, and an admin dashboard.',
    stack: 'Vue.js, Node.js, Express, MongoDB, Google OAuth',
    search: 'quizverse vue nodejs express mongodb oauth web full-stack'
  },
  'ghazalabukhari': {
    priority: 9,
    category: 'Frontend • React',
    title: 'Ghazala Bukhari: Commercial Brand Showcase',
    description: 'Modern brand website built with React and Vite for fashion designer Ghazala Bukhari, showcasing collections, brand identity, and bespoke services.',
    stack: 'React, Vite, CSS, Responsive UI',
    search: 'ghazalabukhari react vite css frontend fashion showcase'
  },
  'infosec_a2': {
    priority: 10,
    category: 'Security • Cryptography',
    title: 'Secure Chat System (Application Layer)',
    description: 'Application-layer encrypted client-server chat system built without TLS, implementing AES-128 CBC encryption, PKCS7 padding, and per-message initialization vectors.',
    stack: 'Python, AES-128, Cryptography, Sockets',
    search: 'infosec_a2 python security cryptography aes chat sockets'
  },
  'ahmed-hannan.github.io': {
    priority: 11,
    category: 'Web • Portfolio',
    title: 'ahmed-hannan.github.io',
    description: 'Source repository for this personal portfolio website featuring a 3D canvas backdrop, dynamic GitHub API repository syncing, and GitHub Pages deployment.',
    stack: 'HTML5, CSS3, Vanilla JS, GitHub Pages',
    search: 'ahmed-hannan.github.io portfolio html css javascript github pages'
  },
  'i220943_i221003_compilerconst_phase2': {
    priority: 12,
    category: 'Compilers • C++ (Fork)',
    title: 'Compiler Construction: CFG Parser Tools',
    description: 'C++ parser preprocessing pipeline implementing context-free grammar left-recursion removal, left-factoring, and FIRST/FOLLOW set computation.',
    stack: 'C++, Formal Grammars, Parsing',
    search: 'compiler construction cfg left factoring recursion first follow c++ fork'
  },
  'serverclientcommunication': {
    priority: 13,
    category: 'Systems • C++',
    title: 'ServerClientCommunication',
    description: 'Inter-process server-client terminal communication engine implemented in C++ on Ubuntu Linux.',
    stack: 'C++, Ubuntu Linux, IPC',
    search: 'serverclientcommunication c++ linux ubuntu ipc terminals'
  },
  'pacmanmultithreading': {
    priority: 14,
    category: 'Concurrency • C++',
    title: 'PacmanMultithreading',
    description: 'Multithreaded Pacman game built with C++ and SFML, managing independent ghost and input threads with synchronized game state updates.',
    stack: 'C++, POSIX Threads, SFML',
    search: 'pacmanmultithreading c++ sfml multithreading concurrency game'
  },
  'x86pacman': {
    priority: 15,
    category: 'Low-Level • Assembly',
    title: 'x86Pacman',
    description: 'Terminal-based Pacman game written in x86 Assembly language with direct console rendering, keyboard interrupts, and ghost movement logic.',
    stack: 'x86 Assembly, MASM, Irvine32',
    search: 'x86pacman assembly masm low-level terminal game'
  },
  'dataprojectsummers': {
    priority: 16,
    category: 'Data Structures • C++',
    title: 'dataprojectSummers',
    description: 'C++ classroom and quiz management system built from scratch using custom binary search trees, heaps, queues, and file persistence.',
    stack: 'C++, Trees, Heaps, Queues',
    search: 'dataprojectsummers c++ data structures binary tree heap queue'
  },
  'spaceshooter': {
    priority: 17,
    category: 'Game Dev • C++',
    title: 'SpaceShooter',
    description: '2D arcade space shooter game developed in C++ using SFML on Ubuntu with sprite collision detection and wave progression.',
    stack: 'C++, SFML, Linux',
    search: 'spaceshooter c++ sfml ubuntu 2d arcade game'
  },
  'tetris': {
    priority: 18,
    category: 'Game Dev • C / C++',
    title: 'Tetris',
    description: 'Classic Tetris remake in C/C++ with SFML audio and graphics, adding color-matching bomb mechanics that clear connected blocks on impact.',
    stack: 'C, C++, SFML, Matrix Logic',
    search: 'tetris c c++ sfml game ubuntu'
  },
  'hangmanbasic': {
    priority: 19,
    category: 'Foundations • C++',
    title: 'HangmanBasic',
    description: 'Foundational C++ console word-guessing game built around string handling, state loops, and interactive terminal prompts.',
    stack: 'C++, Terminal I/O',
    search: 'hangmanbasic c++ console game algorithms'
  },
  'summersdata': {
    priority: 20,
    category: 'Coursework Archive',
    title: 'SummersData',
    description: 'Initial coursework repository created alongside the summer Data Structures workspace on GitHub.',
    stack: 'GitHub Repository',
    search: 'summersdata data structures archive repository'
  },
  'ahmed-hannan': {
    priority: 21,
    category: 'GitHub Profile • Automation',
    title: 'ahmed-hannan (Profile README)',
    description: 'GitHub profile repository featuring custom SVG banners and scheduled GitHub Actions workflows that generate live GraphQL activity cards and contribution snakes.',
    stack: 'Python, GitHub Actions, GraphQL API, SVG',
    search: 'ahmed-hannan profile readme github actions python svg stats'
  }
};

function renderLiveRepoCards(repos) {
  const grid = document.getElementById('all-repos-grid');
  if (!grid || !Array.isArray(repos) || !repos.length) return;

  const sorted = [...repos].sort((a, b) => {
    const metaA = CURATED_PUBLIC_REPOS[a.name.toLowerCase()];
    const metaB = CURATED_PUBLIC_REPOS[b.name.toLowerCase()];
    const prioA = metaA ? metaA.priority : 0;
    const prioB = metaB ? metaB.priority : 0;
    if (prioA !== prioB) {
      if (prioA === 0) return -1;
      if (prioB === 0) return 1;
      return prioA - prioB;
    }
    return new Date(b.pushed_at || 0) - new Date(a.pushed_at || 0);
  });

  grid.innerHTML = sorted.map((repo) => {
    const key = repo.name.toLowerCase();
    const meta = CURATED_PUBLIC_REPOS[key];
    const lang = repo.language || 'Repository';
    const category = meta
      ? meta.category
      : `${repo.fork ? 'Fork • ' : 'Public Repo • '}${lang}`;
    const title = meta ? meta.title : repo.name;
    const description =
      (meta && meta.description) ||
      repo.description ||
      `Public ${lang} repository on GitHub.`;
    const stack = meta ? meta.stack : lang;
    const searchTokens = [
      repo.name,
      lang,
      description,
      meta ? meta.search : '',
      ...(Array.isArray(repo.topics) ? repo.topics : [])
    ].join(' ');

    return `
      <article class="project-card" data-search="${escapeHtml(searchTokens)}">
        <div>
          <div class="project-card-header">
            <span class="project-category-text">${escapeHtml(category)}</span>
            <div class="project-actions">
              <a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer" class="icon-btn" aria-label="${escapeHtml(repo.name)} GitHub">
                <i class="fa-brands fa-github"></i>
              </a>
            </div>
          </div>
          <h3 class="project-title">
            <a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(title)}</a>
          </h3>
          <p class="project-description">${escapeHtml(description)}</p>
          <div class="project-tech-text">
            <strong>Stack:</strong> ${escapeHtml(stack)}
          </div>
        </div>
        <div class="project-footer">
          <a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer" class="project-link-cta">
            <span>View Repository</span>
            <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>
      </article>
    `;
  }).join('');

  initCardSpotlight();
  applyAllReposFilter();
}

async function initGitHubReposSync() {
  const CACHE_KEY = 'ah_github_public_sync_v1';
  const CACHE_TTL_MS = 10 * 60 * 1000;
  const needsRepoList = Boolean(document.getElementById('all-repos-grid'));

  try {
    const cachedRaw = sessionStorage.getItem(CACHE_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      const fresh = Date.now() - cached.timestamp < CACHE_TTL_MS;
      if (fresh && typeof cached.publicCount === 'number' && (!needsRepoList || Array.isArray(cached.repos))) {
        updateLiveRepoCounts(cached.publicCount);
        if (needsRepoList && cached.repos) {
          renderLiveRepoCards(cached.repos);
        }
        return;
      }
    }
  } catch {
    // Ignore storage errors and proceed with network fetch
  }

  try {
    const userResp = await fetch('https://api.github.com/users/ahmed-hannan');
    if (!userResp.ok) return;
    const userData = await userResp.json();
    let publicCount = typeof userData.public_repos === 'number' ? userData.public_repos : null;

    let repos = null;
    if (needsRepoList) {
      const reposResp = await fetch('https://api.github.com/users/ahmed-hannan/repos?per_page=100&sort=pushed');
      if (reposResp.ok) {
        const fetched = await reposResp.json();
        if (Array.isArray(fetched)) {
          repos = fetched;
          publicCount = fetched.length;
        }
      }
    }

    if (publicCount !== null) {
      updateLiveRepoCounts(publicCount);
    }
    if (needsRepoList && repos) {
      renderLiveRepoCards(repos);
    }

    try {
      sessionStorage.setItem(
        CACHE_KEY,
        JSON.stringify({
          timestamp: Date.now(),
          publicCount,
          repos
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  } catch {
    // Graceful fallback to server-rendered counts and cards
  }
}
