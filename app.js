// Portfolio App Logic & Interactive Features

document.addEventListener('DOMContentLoaded', () => {
    // 1. Navigation Toggle for Mobile
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');
    
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        // Close menu when link is clicked
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });
    }

    // 2. Smooth Scrolling for Navigation Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const navHeight = document.querySelector('header').offsetHeight;
                window.scrollTo({
                    top: targetElement.offsetTop - navHeight,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 3. Scroll Reveal Animation using IntersectionObserver
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Unobserve once revealed to maintain state
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // 4. Skills Progress Bars Animation
    const skillsSection = document.getElementById('skills');
    const progressBars = document.querySelectorAll('.progress-fill');
    
    if (skillsSection && progressBars.length > 0) {
        const skillsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    progressBars.forEach(bar => {
                        const width = bar.getAttribute('data-width');
                        bar.style.width = width + '%';
                    });
                    skillsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        skillsObserver.observe(skillsSection);
    }

    // 5. Interactive AWS Cloud Cost Estimator Dashboard (Project 2 Showcase)
    initAwsCostEstimator();

    // 6. Contact Form validation & Google Sheets Integration
    const contactForm = document.getElementById('contact-form');
    const formResponse = document.getElementById('form-response');
    // Paste your deployed Google Apps Script Web App URL below:
    const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwCBSj8rrZsVQEhvpOWFV-1paFtD3si1ErIgKYcfym0o4qgUr8FQKI3M8mLxga7nqAT/exec';

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = document.getElementById('cf-name').value.trim();
            const email = document.getElementById('cf-email').value.trim();
            const subject = document.getElementById('cf-subject').value.trim();
            const message = document.getElementById('cf-message').value.trim();

            if (!name || !email || !subject || !message) {
                showFormResponse('Please fill in all fields.', 'error');
                return;
            }

            if (!isValidEmail(email)) {
                showFormResponse('Please enter a valid email address.', 'error');
                return;
            }

            if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL') {
                showFormResponse('Google Sheet endpoint not configured yet. Deploy google-apps-script.gs as a Web App and paste the URL into app.js.', 'error');
                return;
            }

            showFormResponse('Sending message... Recording your details...', 'loading');

            try {
                const formData = new FormData();
                formData.append('timestamp', new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));
                formData.append('name', name);
                formData.append('email', email);
                formData.append('subject', subject);
                formData.append('message', message);

                await fetch(GOOGLE_SCRIPT_URL, {
                    method: 'POST',
                    mode: 'no-cors',
                    body: formData
                });

                showFormResponse('SUCCESS: Your details and message have been saved. M Harikrishnan will contact you shortly.', 'success');
                contactForm.reset();
            } catch (err) {
                showFormResponse('ERROR: Could not submit message. Please try again or email hari44144@gmail.com directly.', 'error');
            }
        });
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function showFormResponse(msg, type) {
        if (!formResponse) return;
        formResponse.className = 'form-response-msg ' + type;
        formResponse.innerHTML = msg;
        formResponse.style.display = 'block';

        if (type === 'success') {
            setTimeout(() => {
                formResponse.style.fadeOut = 'true';
                // fade out animation
                formResponse.style.display = 'none';
            }, 6000);
        }
    }
});

// AWS Cloud Cost Estimator Dashboard Logic
function initAwsCostEstimator() {
    const serviceSelector = document.getElementById('aws-service');
    const ec2Config = document.getElementById('config-ec2');
    const s3Config = document.getElementById('config-s3');
    const rdsConfig = document.getElementById('config-rds');
    
    const ec2Instance = document.getElementById('ec2-instance');
    const ec2Count = document.getElementById('ec2-count');
    const ec2Hours = document.getElementById('ec2-hours');
    const ec2CountVal = document.getElementById('ec2-count-val');
    const ec2HoursVal = document.getElementById('ec2-hours-val');
    
    const s3Storage = document.getElementById('s3-storage');
    const s3Transfer = document.getElementById('s3-transfer');
    const s3StorageVal = document.getElementById('s3-storage-val');
    const s3TransferVal = document.getElementById('s3-transfer-val');
    
    const rdsInstance = document.getElementById('rds-instance');
    const rdsStorage = document.getElementById('rds-storage');
    const rdsStorageVal = document.getElementById('rds-storage-val');
    
    const savingsDiscount = document.getElementById('savings-discount');
    const monthlyEstimate = document.getElementById('monthly-estimate');
    const breakdownList = document.getElementById('cost-breakdown');
    const costChartCanvas = document.getElementById('cost-chart');

    if (!serviceSelector) return;

    // Service pricing database (Mock AWS Pricing API)
    const pricing = {
        ec2: {
            't3.micro': 0.0104, // hourly
            't3.medium': 0.0416,
            'm5.large': 0.096,
            'c5.xlarge': 0.17
        },
        s3: {
            storageGb: 0.023, // per GB per month
            transferGb: 0.09  // outbound transfer per GB
        },
        rds: {
            'db.t3.micro': 0.017, // hourly
            'db.t3.medium': 0.068,
            'db.m5.large': 0.152,
            storageGb: 0.115 // per GB per month
        }
    };

    // Track state of resources
    let state = {
        ec2: { instance: 't3.micro', count: 1, hours: 24 },
        s3: { storage: 100, transfer: 50 },
        rds: { instance: 'db.t3.micro', storage: 20 },
        savingsPlan: false
    };

    // Switch config panels
    serviceSelector.addEventListener('change', (e) => {
        const val = e.target.value;
        ec2Config.style.display = val === 'ec2' ? 'block' : 'none';
        s3Config.style.display = val === 's3' ? 'block' : 'none';
        rdsConfig.style.display = val === 'rds' ? 'block' : 'none';
    });

    // Event listeners for inputs
    if (ec2Instance) ec2Instance.addEventListener('change', (e) => { state.ec2.instance = e.target.value; calculateCost(); });
    if (ec2Count) ec2Count.addEventListener('input', (e) => { state.ec2.count = parseInt(e.target.value) || 1; ec2CountVal.textContent = state.ec2.count; calculateCost(); });
    if (ec2Hours) ec2Hours.addEventListener('input', (e) => { state.ec2.hours = parseInt(e.target.value) || 0; ec2HoursVal.textContent = state.ec2.hours; calculateCost(); });
    
    if (s3Storage) s3Storage.addEventListener('input', (e) => { state.s3.storage = parseInt(e.target.value) || 0; s3StorageVal.textContent = state.s3.storage + ' GB'; calculateCost(); });
    if (s3Transfer) s3Transfer.addEventListener('input', (e) => { state.s3.transfer = parseInt(e.target.value) || 0; s3TransferVal.textContent = state.s3.transfer + ' GB'; calculateCost(); });
    
    if (rdsInstance) rdsInstance.addEventListener('change', (e) => { state.rds.instance = e.target.value; calculateCost(); });
    if (rdsStorage) rdsStorage.addEventListener('input', (e) => { state.rds.storage = parseInt(e.target.value) || 0; rdsStorageVal.textContent = state.rds.storage + ' GB'; calculateCost(); });

    if (savingsDiscount) savingsDiscount.addEventListener('change', (e) => { state.savingsPlan = e.target.checked; calculateCost(); });

    function calculateCost() {
        // Compute individual service costs
        const hoursInMonth = 730;
        
        // EC2 Cost
        const ec2HourlyRate = pricing.ec2[state.ec2.instance];
        const ec2MonthlyHours = (state.ec2.hours / 24) * hoursInMonth;
        let ec2Cost = ec2HourlyRate * state.ec2.count * ec2MonthlyHours;
        
        // S3 Cost
        const s3StorageCost = state.s3.storage * pricing.s3.storageGb;
        const s3TransferCost = state.s3.transfer * pricing.s3.transferGb;
        let s3Cost = s3StorageCost + s3TransferCost;

        // RDS Cost
        const rdsHourlyRate = pricing.rds[state.rds.instance];
        const rdsComputeCost = rdsHourlyRate * hoursInMonth;
        const rdsStorageCost = state.rds.storage * pricing.rds.storageGb;
        let rdsCost = rdsComputeCost + rdsStorageCost;

        // Apply savings plan discount (30% off EC2 and RDS compute)
        if (state.savingsPlan) {
            ec2Cost *= 0.70;
            rdsCost = (rdsComputeCost * 0.70) + rdsStorageCost; // discount only applies to compute instance
        }

        const totalCost = ec2Cost + s3Cost + rdsCost;

        // Update total monthly display
        animateValue(monthlyEstimate, parseFloat(monthlyEstimate.textContent.replace('$', '')), totalCost, 400);

        // Update detailed breakdowns
        updateBreakdownList(ec2Cost, s3Cost, rdsCost);

        // Draw summary chart
        drawCostChart(ec2Cost, s3Cost, rdsCost);
    }

    function updateBreakdownList(ec2, s3, rds) {
        breakdownList.innerHTML = `
            <li>
                <span>EC2 Compute (${state.ec2.count}x ${state.ec2.instance})</span>
                <strong>$${ec2.toFixed(2)}</strong>
            </li>
            <li>
                <span>S3 Storage & Data Transfer</span>
                <strong>$${s3.toFixed(2)}</strong>
            </li>
            <li>
                <span>Amazon RDS (${state.rds.instance})</span>
                <strong>$${rds.toFixed(2)}</strong>
            </li>
            ${state.savingsPlan ? '<li class="discount-applied"><span>AWS Savings Plan Discount</span><strong>-30% on Compute</strong></li>' : ''}
        `;
    }

    function drawCostChart(ec2, s3, rds) {
        if (!costChartCanvas) return;
        const ctx = costChartCanvas.getContext('2d');
        const width = costChartCanvas.width;
        const height = costChartCanvas.height;
        ctx.clearRect(0, 0, width, height);

        const total = ec2 + s3 + rds;
        if (total === 0) {
            ctx.fillStyle = '#888';
            ctx.textAlign = 'center';
            ctx.fillText('No cost incurred', width / 2, height / 2);
            return;
        }

        const ec2Pct = ec2 / total;
        const s3Pct = s3 / total;
        const rdsPct = rds / total;

        // Simple Doughnut Chart
        const centerX = width / 2;
        const centerY = height / 2;
        const outerRadius = Math.min(centerX, centerY) - 10;
        const innerRadius = outerRadius - 20;

        let startAngle = -Math.PI / 2;

        const drawSegment = (percentage, color) => {
            if (percentage === 0) return;
            const endAngle = startAngle + (percentage * Math.PI * 2);
            ctx.beginPath();
            ctx.arc(centerX, centerY, outerRadius, startAngle, endAngle);
            ctx.arc(centerX, centerY, innerRadius, endAngle, startAngle, true);
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.fill();
            startAngle = endAngle;
        };

        drawSegment(ec2Pct, '#0066cc');  // Royal Blue
        drawSegment(s3Pct, '#00f2fe');   // Bright Teal/Cyan
        drawSegment(rdsPct, '#9d4edd');  // AWS Purple/Violet

        // Draw center text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Monthly', centerX, centerY - 10);
        ctx.font = '14px Inter, sans-serif';
        ctx.fillStyle = '#8892b0';
        ctx.fillText('Allocation', centerX, centerY + 12);
    }

    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const currentVal = progress * (end - start) + start;
            obj.textContent = '$' + currentVal.toFixed(2);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    // Initial calculation
    calculateCost();
}
