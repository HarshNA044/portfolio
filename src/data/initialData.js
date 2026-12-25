export const INITIAL_PORTFOLIO_DATA = {
    profile: {
        name: 'Harsh',
        title: 'Software Development Student',
        headline: 'A motivated and results-driven student with a passion for software development',
        bio: 'Motivated and results-driven student experienced in front-end development, full-stack web application creation, and prompt engineering, with a proven ability to drive user engagement and build impactful software.',
        shortIntro: 'I build full-stack web applications, explore generative AI and prompt engineering, and turn ideas into working software.',
        email: 'harshna63@gmail.com',
        phone: '',
        location: 'New Delhi, Delhi 110046',
        currentEducation: 'BSc. Physical Science with Computer Science',
        university: 'Atma Ram Sanatan Dharma College, University of Delhi',
        status: 'Open to opportunities',
        tagline: 'Building web applications and exploring AI. Looking for software engineering opportunities.',
        about: 'Motivated and results-driven student experienced in front-end development, full-stack web application creation, and prompt engineering, with a proven ability to drive user engagement and build clean, scalable systems.',
        careerInterests: ['Software Engineering', 'Full-Stack Development', 'AI / ML Integration'],
        technicalInterests: ['React', 'TypeScript', 'Python', 'FastAPI', 'Google AI Studio'],
        personalHighlights: [],
        avatarUrl: '',
        availableForHire: true,
        socialLinks: [
            {
                id: 'soc-0',
                platform: 'linkedin',
                label: 'LinkedIn',
                url: 'https://linkedin.com/in/harsh044',
                iconName: 'Linkedin'
            },
            {
                id: 'soc-1',
                platform: 'github',
                label: 'GitHub',
                url: 'https://github.com/harshna044',
                iconName: 'Github'
            }
        ],
        socials: {
            github: 'https://github.com/harshna044',
            linkedin: 'https://linkedin.com/in/harsh044',
            twitter: '',
            website: ''
        },
        stats: []
    },
    stats: [],
    education: [
        {
            institution: 'Atma Ram Sanatan Dharma College, University of Delhi',
            degree: 'BSc.',
            fieldOfStudy: 'Physical Science with Computer Science',
            startYear: '2023',
            endYear: '2027',
            grade: '8.33/10 CGPA',
            location: 'New Delhi, India',
            relevantCoursework: ['Data Structures', 'Operating Systems', 'Computer Networks', 'Database Management'],
            id: 'extracted-edu-1789651434627-0',
            order: 1,
            level: 'Graduation'
        }
    ],
    skills: [
        { id: 'sk-1', name: 'Python', category: 'Programming Languages' },
        { id: 'sk-2', name: 'C++', category: 'Programming Languages' },
        { id: 'sk-3', name: 'HTML', category: 'Web Development' },
        { id: 'sk-19', name: 'CSS', category: 'Web Development' },
        { id: 'sk-20', name: 'JavaScript', category: 'Web Development' },
        { id: 'sk-4', name: 'React', category: 'Web Development' },
        { id: 'sk-5', name: 'FastAPI', category: 'Web Development' },
        { id: 'sk-6', name: 'SQL', category: 'Databases' },
        { id: 'sk-7', name: 'VS Code', category: 'Developer Tools' },
        { id: 'sk-8', name: 'GitHub', category: 'Developer Tools' },
        { id: 'sk-9', name: 'Google Colab', category: 'Developer Tools' },
        { id: 'sk-10', name: 'Jupyter', category: 'Developer Tools' },
        { id: 'sk-11', name: 'Google AI Studio', category: 'AI / Machine Learning' },
        { id: 'sk-12', name: 'NumPy', category: 'AI / Machine Learning' },
        { id: 'sk-13', name: 'Pandas', category: 'AI / Machine Learning' },
        { id: 'sk-14', name: 'Matplotlib', category: 'AI / Machine Learning' },
        { id: 'sk-15', name: 'Seaborn', category: 'AI / Machine Learning' },
        { id: 'sk-16', name: 'LangChain', category: 'AI / Machine Learning' },
        { id: 'sk-17', name: 'Scikit-Learn', category: 'AI / Machine Learning' },
        { id: 'sk-18', name: 'OpenCV', category: 'AI / Machine Learning' }
    ],
    skillCategories: [
        {
            category: 'Programming Languages',
            items: ['Python', 'C++']
        },
        {
            category: 'Web Development',
            items: ['React', 'FastAPI', 'HTML', 'CSS', 'JavaScript']
        },
        {
            category: 'Databases',
            items: ['SQL']
        },
        {
            category: 'Developer Tools',
            items: ['VS Code', 'GitHub', 'Google Colab', 'Jupyter']
        },
        {
            category: 'AI / Machine Learning',
            items: ['Google AI Studio', 'LangChain', 'Scikit-Learn', 'OpenCV', 'NumPy', 'Pandas', 'Matplotlib', 'Seaborn']
        }
    ],
    experience: [
        {
            organization: 'Physics Wallah (PW)',
            role: 'Campus Ambassador',
            startDate: 'November 2024',
            endDate: 'Present',
            location: 'New Delhi, India',
            employmentType: 'Part-time',
            description: 'Engaged prospective students and managed digital marketing strategies.',
            responsibilities: [
                'Educated students on PW course offerings and technical learning roadmaps',
                'Generated over 25 Lakhs+ INR in revenue through strategic campus outreach',
                'Served as an official Exam Observer during national evaluations',
                'Provided one-to-one mentorship and guidance on social media'
            ],
            technologies: [],
            id: 'extracted-exp-1789651434627-0',
            order: 1,
            visible: true
        },
        {
            organization: 'Edunet Foundation (AICTE)',
            role: 'Frontend Web Development Intern',
            startDate: 'August 2025',
            endDate: 'September 2025',
            location: 'Remote',
            employmentType: 'Internship',
            description: 'Developed an interactive browser-based code editor application with live preview capabilities.',
            responsibilities: [
                'Completed intensive foundational training in HTML5, CSS3, and modern JavaScript',
                'Designed an intuitive, responsive front-end user experience with multi-tab layout',
                'Engineered live dynamic preview engine and deployed application to Vercel'
            ],
            technologies: ['HTML', 'CSS', 'JavaScript'],
            id: 'extracted-exp-1789651434627-1',
            order: 2,
            visible: true
        }
    ],
    projects: [
        {
            title: 'Infinitium Society Website',
            category: 'Web Development',
            shortDescription: 'Full-stack digital web portal for event management.',
            detailedDescription: 'Engineered a responsive web portal to manage fests, itineraries, and student inquiries with integrated QR attendance tracking.',
            technologies: [
                'React',
                'Google AI Studio'
            ],
            thumbnailUrl: '/images/projects/infinitium.jpg',
            images: [
                '/images/projects/infinitium.jpg'
            ],
            githubUrl: 'https://github.com/harshna044/infinitium-society',
            demoUrl: 'https://infinitium-society.vercel.app',
            features: [
                'Responsive design for multi-device support',
                'Integrated QR scanner attendance tracking',
                'AI-assisted component prototyping'
            ],
            status: 'Completed',
            featured: true,
            id: 'extracted-proj-1789651434627-0',
            order: 1
        },
        {
            title: 'The Last-Minute Life Saver',
            category: 'AI / Machine Learning',
            shortDescription: 'AI-Powered Productivity Companion.',
            detailedDescription: 'End-to-end prototype for intelligent task planning, dynamic prioritization, and contextual schedule optimization.',
            technologies: [
                'Google AI Studio'
            ],
            thumbnailUrl: '/images/projects/last_minute_saver.jpg',
            images: [
                '/images/projects/last_minute_saver.jpg'
            ],
            githubUrl: 'https://github.com/harshna044/last-minute-life-saver',
            demoUrl: 'https://last-minute-lifesaver.streamlit.app',
            features: [
                'Intelligent task prioritization engine',
                'AI-powered dynamic scheduling',
                'Context-aware productivity reminders',
                'Calendar workflow integration'
            ],
            status: 'Completed',
            featured: true,
            id: 'extracted-proj-1789651434627-1',
            order: 2
        },
        {
            title: 'Web Code Editor',
            category: 'Web Development',
            shortDescription: 'Interactive, browser-based source code evaluation tool.',
            detailedDescription: 'Constructed a tabbed dynamic viewport engine for real-time front-end script execution with isolated iframe sandbox.',
            technologies: [
                'HTML',
                'CSS',
                'JavaScript'
            ],
            thumbnailUrl: '/images/projects/web_code_editor.jpg',
            images: [
                '/images/projects/web_code_editor.jpg'
            ],
            githubUrl: 'https://github.com/harshna044/web-code-editor',
            demoUrl: 'https://harshna044.github.io/web-code-editor',
            features: [
                'Tabbed dynamic editor viewport',
                'Instant live code execution',
                'Isolated iframe sandbox rendering'
            ],
            status: 'Completed',
            featured: true,
            id: 'extracted-proj-1789651434627-2',
            order: 3
        }
    ],
    certifications: [
        {
            name: 'RAG - Retrieval Augmented Generation & Private AI Strategy',
            issuingOrganization: 'Udemy',
            issueDate: 'Oct 2024',
            credentialId: 'UC-RAG-2024',
            credentialUrl: 'https://www.udemy.com/certificate/UC-RAG-2024/',
            description: undefined,
            skills: ['RAG Architecture', 'Vector Databases', 'LangChain', 'Prompt Strategy'],
            id: 'extracted-cert-1789651434627-0',
            order: 1
        },
        {
            name: 'Google Prompting Essentials',
            issuingOrganization: 'Coursera',
            issueDate: 'Jun 2024',
            credentialId: 'GPE-452109',
            credentialUrl: 'https://www.coursera.org/account/accomplishments/verify/GPE-452109',
            description: undefined,
            skills: ['Prompt Engineering', 'Gemini', 'Generative AI', 'Few-Shot Learning'],
            id: 'extracted-cert-1789651434627-2',
            order: 2
        },
        {
            name: 'Introduction to Generative AI',
            issuingOrganization: 'Google Cloud',
            issueDate: 'Mar 2024',
            credentialId: 'GCP-GENAI-101',
            credentialUrl: 'https://www.cloudskillsboost.google/public_profiles',
            description: undefined,
            skills: ['Generative AI', 'Model Tuning', 'Deep Learning', 'Google Cloud'],
            id: 'extracted-cert-1789651434627-3',
            order: 3
        },
        {
            name: 'SQL (Intermediate)',
            issuingOrganization: 'HackerRank',
            issueDate: 'Aug 2023',
            credentialId: 'HR-SQL-INT',
            credentialUrl: 'https://www.hackerrank.com/certificates',
            description: undefined,
            skills: ['SQL Queries', 'Relational Databases', 'Joins & Subqueries', 'Data Modeling'],
            id: 'extracted-cert-1789651434627-4',
            order: 4
        }
    ],
    achievements: [
        {
            id: 'ach-1',
            title: 'Finalist - Pitchcraft Hackathon',
            organization: 'IEEE GTB4CEC Student Branch',
            date: '2025',
            positionOrResult: 'Finalist',
            description: 'Selected as a Finalist for building Home-AIth, a trust-centric digital rental ecosystem designed to improve verification and transparency.',
            externalUrl: 'https://github.com/harshna044',
            order: 1
        }
    ],
    hackathons: [
        {
            id: 'hack-1',
            name: 'Pitchcraft Hackathon',
            projectTitle: 'Home-AIth',
            organizer: 'IEEE GTB4CEC Student Branch',
            award: 'Finalist',
            date: '2025',
            location: 'New Delhi, India',
            description: 'Digital rental ecosystem designed to improve trust in rental transactions.',
            technologies: ['React', 'Python', 'FastAPI'],
            order: 1
        }
    ],
    activities: [],
    theme: {
        primary: '#2563EB',
        accent: '#0F172A',
        navMode: 'light'
    },
    resume: {
        pdfUrl: '/media-files/resume_1789049416855_Harsh_resume_25082026.pdf',
        lastUpdated: 'Sep 2026',
        fileSize: '101 KB'
    },
    resumes: [
        {
            id: 'res-1789049425711',
            fileName: 'Harsh_resume_25082026.pdf',
            fileSize: 102937,
            uploadedAt: '2026-09-10T14:10:25.711Z',
            fileUrl: '/media-files/resume_1789049416855_Harsh_resume_25082026.pdf',
            isActive: true,
            parsedSummary: 'Extracted 16 skills, 3 projects, 2 experiences, 1 education entries.'
        }
    ],
    media: [],
    contactSubmissions: [],
    settings: {
        themeMode: 'light',
        accentColor: 'blue',
        portfolioName: 'Harsh',
        seoTitle: 'Harsh | Software Developer Portfolio',
        seoDescription: 'Professional portfolio and resume of Harsh - Software Development Student',
        sectionVisibility: {
            hero: true,
            about: true,
            education: true,
            skills: true,
            experience: true,
            projects: true,
            certifications: true,
            achievements: true,
            hackathons: true,
            activities: true,
            resume: true,
            contact: true
        },
        sectionOrder: [
            'hero',
            'about',
            'education',
            'skills',
            'experience',
            'projects',
            'certifications',
            'achievements',
            'contact'
        ],
        lastPublishedAt: new Date().toISOString()
    },
    showcaseImageUrl: '/WA_1791105188892.jpg'
};
