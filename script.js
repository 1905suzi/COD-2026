
// Son Çalıştırılan Kodun Durumu ve Doğrulama Belleği
window.lastRunCodeState = { lang: '', hasError: false, error: null, output: '' };
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

let selectedLang = 'HTML';
let userName = '';
let currentLessonId = null;
let unlockedLevel = 1;

// Cod+ Gamification State
let userStreak = 3;
let userGems = 120;
let userXp = 350;
let userHearts = 5;
const MAX_HEARTS = 5;
const HEART_REGEN_MS = 30 * 60 * 1000;
const MISTAKES_PER_HEART = 3;
let heartMistakeCount = 0;
let nextHeartAt = null;
let heartPracticeState = null;

let currentExamIndex = 0;
let currentQuestionIndex = 0;
let ideTimeout = null; // Otomatik kapanma için zamanlayıcı

function switchTab(view) {
    const login = document.getElementById("login-form");
    const reg = document.getElementById("reg-form");
    const projReg = document.getElementById("proj-reg-form");
    const tabLogin = document.getElementById("tab-btn-login");
    const tabReg = document.getElementById("tab-btn-register");
    const tabProj = document.getElementById("tab-btn-project");

    [login, reg, projReg].forEach(el => {
        if (el) el.classList.remove("active");
    });
    [tabLogin, tabReg, tabProj].forEach(el => {
        if (el) el.classList.remove("active");
    });

    if (view === 'login') {
        if (login) login.classList.add("active");
        if (tabLogin) tabLogin.classList.add("active");
    } else if (view === 'project') {
        if (projReg) projReg.classList.add("active");
        if (tabProj) tabProj.classList.add("active");
    } else {
        if (reg) reg.classList.add("active");
        if (tabReg) tabReg.classList.add("active");
    }
}

function setProjectRegMode(mode) {
    const modeInput = document.getElementById("preg-mode");
    if (modeInput) modeInput.value = mode;

    const createBox = document.getElementById("preg-create-fields");
    const teamBox = document.getElementById("preg-team-code-fields");
    const mentorBox = document.getElementById("preg-mentor-code-fields");
    const submitBtn = document.getElementById("preg-submit-btn");
    const errEl = document.getElementById("preg-error");
    if (errEl) errEl.style.display = "none";

    document.querySelectorAll(".proj-mode-btn").forEach(btn => {
        if (btn.getAttribute("data-mode") === mode) btn.classList.add("active");
        else btn.classList.remove("active");
    });

    if (createBox) createBox.classList.toggle("hidden", mode !== "create");
    if (teamBox) teamBox.classList.toggle("hidden", mode !== "join-team");
    if (mentorBox) mentorBox.classList.toggle("hidden", mode !== "join-mentor");

    if (submitBtn) {
        const lbl = submitBtn.querySelector("span");
        if (lbl) {
            if (mode === "join-team") lbl.innerText = "Grup Koduyla Projeye Katıl";
            else if (mode === "join-mentor") lbl.innerText = "Danışman Panelini Aç & Takip Et";
            else lbl.innerText = "Projeyi Oluştur & Başla";
        }
    }
}

function toggleProjRegMentorFields() {
    const chk = document.getElementById("preg-has-mentor");
    const box = document.getElementById("preg-mentor-optional-box");
    if (!box) return;
    box.classList.toggle("hidden", !(chk && chk.checked));
}

function previewJoinCode(kind) {
    const isMentorKind = (kind === "mentor");
    const input = document.getElementById(isMentorKind ? "preg-mentor-code" : "preg-group-code");
    const preview = document.getElementById(isMentorKind ? "preg-mentor-preview" : "preg-group-preview");
    if (!input || !preview) return;

    const raw = input.value.trim().toUpperCase();
    if (!raw) {
        preview.className = "proj-code-preview";
        preview.innerHTML = isMentorKind
            ? "Öğrenci ekibinden gelen <strong>MNT-...</strong> kodunu girin; sizi ekip üyesi yapmadan doğrudan <strong>Danışman Panelinize</strong> bağlar."
            : "Ekip liderinizden aldığınız <strong>GRP-...</strong> kodunu girerek mevcut projeye katılın.";
        return;
    }

    if (!isMentorKind && raw.startsWith("MNT-")) {
        const mentorMatch = findProjectByMentorCode(raw);
        preview.className = "proj-code-preview warn";
        preview.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Girdiğiniz kod <strong>Danışman Takip Kodu (MNT)</strong>${mentorMatch ? ` ("${escapeHtml(mentorMatch.title)}")` : ''}. Ekip üyesi olmamak ve Danışman Panelinden izlemek için <button type="button" onclick="setProjectRegMode('join-mentor'); document.getElementById('preg-mentor-code').value='${escapeHtml(raw)}'; previewJoinCode('mentor');" style="background:none;border:none;color:#c084fc;text-decoration:underline;cursor:pointer;font-weight:700;padding:0;">Danışman Koduyla sekmesine geçin</button>.`;
        return;
    }

    if (isMentorKind && (raw.startsWith("GRP-") || raw.startsWith("TF-") || raw.startsWith("PRJ-"))) {
        const groupMatch = findProjectByGroupCode(raw);
        preview.className = "proj-code-preview warn";
        preview.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Bu kod bir <strong>Grup / Takım Kodu</strong>${groupMatch ? ` ("${escapeHtml(groupMatch.title)}")` : ''}. Öğrenci ekibine katılmak için <button type="button" onclick="setProjectRegMode('join-team'); document.getElementById('preg-group-code').value='${escapeHtml(raw)}'; previewJoinCode('team');" style="background:none;border:none;color:#38bdf8;text-decoration:underline;cursor:pointer;font-weight:700;padding:0;">Grup Koduyla Katıl sekmesine geçin</button>.`;
        return;
    }

    const match = isMentorKind ? findProjectByMentorCode(raw) : findProjectByGroupCode(raw);
    if (match) {
        preview.className = "proj-code-preview success";
        preview.innerHTML = isMentorKind
            ? `<i class="fa-solid fa-circle-check"></i> <strong>${escapeHtml(match.title)}</strong> doğrulandı. Proje Yöneticisi: <strong>${escapeHtml(match.manager || match.creator)}</strong>. Ekip üyesi olmadan Danışman Panelinde izleyeceksiniz.`
            : `<i class="fa-solid fa-circle-check"></i> <strong>${escapeHtml(match.title)}</strong> bulundu. Ekip Yöneticisi: <strong>${escapeHtml(match.manager || match.creator)}</strong> (${(match.members || []).length} üye).`;
    } else if (raw.length >= 5) {
        preview.className = "proj-code-preview error";
        preview.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> Bu koda ait aktif proje bulunamadı. Kodu kontrol edin (örn: ${isMentorKind ? 'MNT-FN901' : 'GRP-FN26A'}).`;
    } else {
        preview.className = "proj-code-preview";
        preview.innerText = "Kod kontrol ediliyor...";
    }
}

function validateProjectRegister() {
    const mode = document.getElementById("preg-mode") ? document.getElementById("preg-mode").value : "create";
    const name = document.getElementById("preg-name").value.trim();
    const email = document.getElementById("preg-email").value.trim().toLowerCase();
    const pass = document.getElementById("preg-pass").value;
    const confirmPass = document.getElementById("preg-pass-confirm").value;
    const edu = document.getElementById("preg-education") ? document.getElementById("preg-education").value : "Lisans";
    const institution = document.getElementById("preg-institution") ? document.getElementById("preg-institution").value.trim() : "";
    const errorEl = document.getElementById("preg-error");

    const showErr = (msg) => {
        if (errorEl) {
            errorEl.innerText = msg;
            errorEl.style.display = "block";
        }
    };

    if (!name || !email || !pass || !confirmPass || !institution) {
        showErr("Lütfen ad soyad, e-posta, şifre ve kurum/üniversite alanlarını doldurun.");
        return;
    }
    if (pass.length < 6) {
        showErr("Şifre en az 6 karakter olmalıdır.");
        return;
    }
    if (pass !== confirmPass) {
        showErr("Şifreler eşleşmiyor!");
        return;
    }

    const projects = getProjects();

    if (mode === "join-mentor") {
        const mentorCode = (document.getElementById("preg-mentor-code").value || "").trim().toUpperCase();
        if (!mentorCode) {
            showErr("Lütfen danışman takip kodunu (MNT-...) girin.");
            return;
        }
        if (mentorCode.startsWith("GRP-") || mentorCode.startsWith("TF-") || mentorCode.startsWith("PRJ-")) {
            showErr("Grup kodunu burada kullanamazsınız. Takıma katılmak için 'Grup Koduyla Katıl' sekmesini seçin.");
            return;
        }
        const targetProj = findProjectByMentorCode(mentorCode);
        if (!targetProj) {
            showErr("Girilen Danışman Takip Koduna ait proje bulunamadı.");
            return;
        }
        if (errorEl) errorEl.style.display = "none";

        targetProj.advisor = name;
        targetProj.advisorEmail = email;
        targetProj.advisorStatus = "active";
        targetProj.isCorporate = true;
        // Danışman ekip üyesi değildir; varsa eski kalıntıyı temizle
        targetProj.members = (targetProj.members || []).filter(m => !m.startsWith(name + " (") && !/\(Danışman\)/i.test(m));
        const updatedProjects = projects.map(p => p.id === targetProj.id ? normalizeProject(targetProj) : p);
        saveProjects(updatedProjects);

        userName = name;
        userProfile = {
            ...createDefaultUserProfile(),
            username: name,
            name: name,
            email: email,
            password: pass,
            educationLevel: edu,
            mentorLevel: edu,
            role: "danisman",
            originalRole: "danisman",
            isMentorAccount: true,
            registeredWithProject: true,
            department: institution,
            domain: "fullstack",
            projects: targetProj.title,
            bio: `${institution} · Proje Danışmanı`,
            avatar: "👨‍🏫",
            isLoggedIn: true,
            authProvider: "project",
            xp: 100,
            gems: 50,
            streak: 1,
            level: "Danışman",
            mentorProfile: { field: targetProj.category || "Proje Danışmanı", experience: edu }
        };
        saveUserProfileToStorage();
        saveUserToDb(email, userProfile);
        startMentorApp();
        renderProjects("my");
        alert(`🎓 Danışman hesabınız oluşturuldu!\n\n"${targetProj.title}" projesine Danışman Takip Kodu (${mentorCode}) ile bağlandınız.\nEkip üyesi olarak değil, Danışman Paneliniz üzerinden görev ve ilerlemeyi takip edebilirsiniz.`);
        return;
    }

    if (mode === "join-team") {
        const groupCode = (document.getElementById("preg-group-code").value || "").trim().toUpperCase();
        const memberRole = document.getElementById("preg-member-role") ? document.getElementById("preg-member-role").value : "Geliştirici";
        if (!groupCode) {
            showErr("Lütfen ekip liderinden aldığınız Grup Kodunu (GRP-...) girin.");
            return;
        }
        if (groupCode.startsWith("MNT-")) {
            showErr("Bu bir Danışman Takip Kodudur (MNT-). Danışman girişi için 'Danışman Koduyla' sekmesini seçin.");
            return;
        }
        const targetProj = findProjectByGroupCode(groupCode);
        if (!targetProj) {
            showErr("Girilen Grup Koduna ait proje bulunamadı.");
            return;
        }
        if (errorEl) errorEl.style.display = "none";

        if (!(targetProj.members || []).some(m => m.startsWith(name + " ("))) {
            targetProj.members = [...(targetProj.members || []), `${name} (${memberRole})`];
        }
        const updatedProjects = projects.map(p => p.id === targetProj.id ? normalizeProject(targetProj) : p);
        saveProjects(updatedProjects);

        userName = name;
        userProfile = {
            ...createDefaultUserProfile(),
            username: name,
            name: name,
            email: email,
            password: pass,
            educationLevel: edu,
            mentorLevel: "",
            role: "ogrenci",
            originalRole: "ogrenci",
            isMentorAccount: false,
            registeredWithProject: true,
            department: institution,
            domain: "frontend",
            projects: targetProj.title,
            bio: `${institution} · ${memberRole}`,
            avatar: "🧑‍💻",
            isLoggedIn: true,
            authProvider: "project",
            xp: 100,
            gems: 50,
            streak: 1,
            level: "Çırak"
        };
        saveUserProfileToStorage();
        saveUserToDb(email, userProfile);
        startApp();
        switchView("projects");
        renderProjects("my");
        alert(`🚀 Ekibe hoş geldin, ${name}!\n\nGrup Kodu (${groupCode}) ile "${targetProj.title}" projesine ${memberRole} olarak katıldın.\n0 XP engeline takılmadan doğrudan proje ve görev takibine başlayabilirsin.`);
        return;
    }

    // MOD 1: YENİ PROJE AÇARAK KAYIT
    const category = document.getElementById("preg-category") ? document.getElementById("preg-category").value : "TÜBİTAK / Yarışma";
    const projTitle = document.getElementById("preg-title") ? document.getElementById("preg-title").value.trim() : "";
    const projDesc = document.getElementById("preg-desc") ? document.getElementById("preg-desc").value.trim() : "";
    const projTechRaw = document.getElementById("preg-tech") ? document.getElementById("preg-tech").value.trim() : "";
    const projRef = document.getElementById("preg-ref") ? document.getElementById("preg-ref").value.trim() : "";
    const hasMentor = !!(document.getElementById("preg-has-mentor") && document.getElementById("preg-has-mentor").checked);
    const mentorName = (hasMentor && document.getElementById("preg-mentor-name")) ? document.getElementById("preg-mentor-name").value.trim() : "";
    const mentorEmail = (hasMentor && document.getElementById("preg-mentor-email")) ? document.getElementById("preg-mentor-email").value.trim().toLowerCase() : "";

    if (!projTitle || projTitle.length < 3) {
        showErr("Lütfen projeniz için geçerli bir Proje Adı girin.");
        return;
    }
    if (!projDesc || projDesc.length < 15) {
        showErr("Projenizi doğrulayabilmemiz için lütfen en az 15 karakterlik kısa bir Proje Özeti yazın.");
        return;
    }
    if (hasMentor && (!mentorName && !mentorEmail)) {
        showErr("Danışman ekleme kutucuğu seçiliyken lütfen Danışman Adı veya E-postası girin (ya da kutucuğu kapatıp sonra ekleyin).");
        return;
    }
    if (errorEl) errorEl.style.display = "none";

    const techList = projTechRaw ? projTechRaw.split(",").map(t => t.trim()).filter(Boolean) : ["HTML5", "JavaScript", "Python"];
    const groupCode = generateGroupCode();
    const mentorCode = generateMentorCode();
    const mentorUrl = buildMentorInviteUrl(mentorCode);

    const newProj = normalizeProject({
        id: "proj_" + Date.now(),
        title: projTitle,
        creator: name,
        creatorRole: "Proje Yöneticisi (Proje Kaydı)",
        desc: projDesc,
        tech: techList,
        lookingFor: ["Frontend Geliştirici", "Backend Geliştirici"],
        manager: name,
        advisor: mentorName || null,
        advisorEmail: mentorEmail || null,
        advisorStatus: (mentorName || mentorEmail) ? "invited" : "unassigned",
        university: institution,
        category: category,
        referenceCode: projRef || null,
        isCorporate: true,
        inviteCode: groupCode,
        mentorInviteCode: mentorCode,
        members: [`${name} (Proje Yöneticisi)`]
    });

    projects.unshift(newProj);
    saveProjects(projects);

    userName = name;
    userProfile = {
        ...createDefaultUserProfile(),
        username: name,
        name: name,
        email: email,
        password: pass,
        educationLevel: edu,
        mentorLevel: "",
        role: "ogrenci",
        originalRole: "ogrenci",
        isMentorAccount: false,
        registeredWithProject: true,
        department: institution,
        domain: "fullstack",
        languages: techList.join(", "),
        projects: projTitle,
        bio: `${institution} · ${category}`,
        avatar: "🧑‍💻",
        isLoggedIn: true,
        authProvider: "project",
        xp: 100,
        gems: 50,
        streak: 1,
        level: "Çırak"
    };

    saveUserProfileToStorage();
    saveUserToDb(email, userProfile);
    startApp();
    switchView("projects");
    renderProjects("my");

    const advisorNotice = newProj.advisor
        ? `Danışman (${newProj.advisor}) ekip üyesi yapılmadan ayrı davet edildi.`
        : `Danışman ekleme isteğe bağlı olduğu için şu an boş bırakıldı; aşağıdaki kod veya linkle istediğiniz zaman davet edebilirsiniz.`;

    alert(`🚀 Proje ile Kayıt Tamamlandı!\n\nProje: ${projTitle} (${category})\n\n👥 Ekip İçin Grup Kodu: ${groupCode}\n(Takım arkadaşların bu kodla ekibe katılır)\n\n🎓 Danışman Takip Kodu: ${mentorCode}\n🔗 Danışman Linki: ${mentorUrl}\n(${advisorNotice})`);
}

function startOnboarding() {
    document.getElementById("landing").classList.add("hidden");
    document.getElementById("onboarding").classList.remove("hidden");
}

function submitOnboardingName() {
    const obInput = document.getElementById("ob-name");
    const enteredName = obInput ? obInput.value.trim() : "";
    if (enteredName) {
        userName = enteredName;
        userProfile.username = enteredName;
        userProfile.name = enteredName;
        if (!userProfile.email) {
            userProfile.email = `${enteredName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'ogrenci'}@codplus.dev`;
        }
        saveUserProfileToStorage();
        if (userProfile.email) {
            saveUserToDb(userProfile.email, userProfile);
        }
    }
    const greet = document.getElementById("greeting-title");
    if (greet) greet.innerText = `Harika, ${userName || 'Geliştirici'}!`;
    nextStep(2);
}

function validateRegister() {
    const name = document.getElementById("reg-name").value.trim();
    const email = document.getElementById("reg-email").value.trim().toLowerCase();
    const pass = document.getElementById("reg-pass").value;
    const confirmPass = document.getElementById("reg-pass-confirm").value;
    const edu = document.getElementById("reg-education") ? document.getElementById("reg-education").value : "Üniversite";
    const role = "ogrenci"; // Tüm kullanıcılar eşit standart hesapla kaydolur; roller proje bazlı kazanılır
    const errorMsg = document.getElementById("reg-error");
    
    if(!name || !email || !pass || !confirmPass) {
        errorMsg.innerText = "Lütfen tüm alanları doldurun!";
        errorMsg.style.display = "block";
        return;
    }
    
    if(pass !== confirmPass) {
        errorMsg.innerText = "Şifreler eşleşmiyor!";
        errorMsg.style.display = "block";
        return;
    }
    
    errorMsg.style.display = "none";
    userName = name;

    // Yeni kullanıcı için tertemiz, önceki oturumdan bağımsız standart profil oluştur
    userProfile = {
        username: name,
        name: name,
        email: email,
        password: pass,
        educationLevel: edu,
        mentorLevel: "",
        role: "ogrenci",
        originalRole: "ogrenci",
        isMentorAccount: false,
        department: "",
        domain: "frontend",
        languages: "",
        projects: "",
        bio: "",
        avatar: "🧑‍💻",
        isLoggedIn: true,
        authProvider: "local",
        xp: 100,
        gems: 50,
        streak: 1,
        level: "Çırak",
        friends: [],
        mentorProfile: null
    };

    saveUserProfileToStorage();
    saveUserToDb(email, userProfile);

    // Backend SQLite sunucusuna da otomatik kaydet
    try {
        fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: email,
                password: pass,
                name: name,
                role: "ogrenci"
            })
        }).catch(() => {});
    } catch(e) {}

    const greet = document.getElementById("greeting-title");
    if (greet) greet.innerText = `Harika, ${userName}!`;
    const obNameInput = document.getElementById("ob-name");
    if (obNameInput) obNameInput.value = userName;
    
    startOnboarding();
    nextStep(2); // İsim zaten alındığı için doğrudan başlangıç adımına geç
}

function toggleMentorRegistrationFields(prefix) {
    const roleSelect = document.getElementById(prefix === 'social' ? 'social-role' : 'reg-role');
    const extraFields = document.getElementById(prefix === 'social' ? 'social-mentor-extra-fields' : 'reg-mentor-extra-fields');
    if (!roleSelect || !extraFields) return;
    extraFields.style.display = (roleSelect.value === 'danisman') ? 'block' : 'none';
}

function applyRoleUI(role) {
    const isMentor = (role === 'danisman');
    const studentNavIds = ["nav-btn-map", "nav-btn-ide", "nav-btn-book", "nav-btn-duel", "chat-invite-duel-btn"];
    const studentOnlyEls = document.querySelectorAll(".nav-student-only");
    
    if (isMentor) {
        document.body.classList.add("mentor-mode");
        studentNavIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.setProperty("display", "none", "important");
        });
        studentOnlyEls.forEach(el => {
            el.style.setProperty("display", "none", "important");
        });
        
        const tasksBadge = document.getElementById("tasks-nav-badge");
        if (tasksBadge) tasksBadge.style.display = "block";

        const mentorBadge = document.getElementById("mentor-badge-indicator");
        if (mentorBadge) {
            mentorBadge.innerText = (userProfile && userProfile.mentorProfile && userProfile.mentorProfile.field) ? 
                `Mentör: ${userProfile.mentorProfile.field}` : "Mentör & Danışman Paneli";
        }

        // Eğer öğrenci ekranlarından biri (harita, ide, el kitabı) açıksa derhal kapat ve projeleri göster
        const projView = document.getElementById("view-projects");
        const tasksView = document.getElementById("view-tasks");
        const isMentorPanelVisible = (projView && !projView.classList.contains("hidden")) || (tasksView && !tasksView.classList.contains("hidden"));
        if (!isMentorPanelVisible) {
            ["view-map", "view-ide", "view-book"].forEach(vid => {
                const v = document.getElementById(vid);
                if (v) v.classList.add("hidden");
            });
            if (projView) {
                projView.classList.remove("hidden");
                const navs = document.querySelectorAll(".nav-item");
                navs.forEach(n => n.classList.remove("active"));
                const projNav = document.getElementById("nav-btn-projects");
                if (projNav) projNav.classList.add("active");
                if (typeof renderProjects === "function") renderProjects();
            }
        }
    } else {
        document.body.classList.remove("mentor-mode");
        studentNavIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.removeProperty("display");
        });
        studentOnlyEls.forEach(el => {
            el.style.removeProperty("display");
        });
    }

    updateMentorQuickToggleBtn();
}

function isMentorUser() {
    return !!(
        userProfile && (
            userProfile.originalRole === 'danisman' ||
            userProfile.role === 'danisman' ||
            userProfile.isMentorAccount === true ||
            (userProfile.email && (
                userProfile.email.toLowerCase().includes('szn.ozer1905') ||
                userProfile.email.toLowerCase().includes('hakan@')
            ))
        )
    );
}

function updateMentorQuickToggleBtn() {
    const isDanisman = isMentorUser();
    const isCurrentlyStudent = (userProfile && userProfile.role === 'ogrenci');
    
    const previewAlertBar = document.getElementById("mentor-preview-alert-bar");
    const mapToggleBtn = document.getElementById("map-mentor-toggle-btn");
    const projToggleBtn = document.getElementById("projects-student-toggle-btn");
    const projPreviewBtn = document.getElementById("projects-student-preview-btn");
    const modalRoleBtn = document.getElementById("modal-role-toggle-btn");
    const modalRoleText = document.getElementById("modal-role-toggle-text");
    const modalRoleBadge = document.getElementById("modal-profile-role-badge");

    if (modalRoleBadge) {
        modalRoleBadge.innerText = (userProfile && userProfile.role === 'danisman') ? 'Danışman / Mentör' : 'Öğrenci';
        modalRoleBadge.style.color = (userProfile && userProfile.role === 'danisman') ? '#c084fc' : '#38bdf8';
        modalRoleBadge.style.background = (userProfile && userProfile.role === 'danisman') ? 'rgba(168,85,247,0.15)' : 'rgba(56,189,248,0.15)';
    }

    if (isDanisman) {
        if (previewAlertBar) {
            previewAlertBar.style.display = isCurrentlyStudent ? "flex" : "none";
        }
        if (modalRoleBtn) {
            modalRoleBtn.style.display = "inline-flex";
            if (modalRoleText) {
                modalRoleText.innerText = isCurrentlyStudent ? 'Danışman Paneline Dön' : 'Öğrenci Görünümüne Geç';
            }
        }
        if (mapToggleBtn) {
            mapToggleBtn.style.display = isCurrentlyStudent ? "inline-flex" : "none";
        }
        if (projToggleBtn) {
            projToggleBtn.style.display = (!isCurrentlyStudent) ? "inline-flex" : "none";
        }
        if (projPreviewBtn) {
            projPreviewBtn.style.display = (!isCurrentlyStudent) ? "inline-flex" : "none";
        }
    } else {
        if (previewAlertBar) previewAlertBar.style.display = "none";
        if (mapToggleBtn) mapToggleBtn.style.display = "none";
        if (projToggleBtn) projToggleBtn.style.display = "none";
        if (projPreviewBtn) projPreviewBtn.style.display = "none";
        if (modalRoleBtn) modalRoleBtn.style.display = "none";
    }
}

function toggleMentorStudentView() {
    const hasDanismanAuthority = isMentorUser();

    if (!hasDanismanAuthority) {
        const authKey = prompt("🔒 Yetkili Güvenlik Doğrulaması:\nDanışman & Mentör moduna geçebilmek için lütfen Kurum Danışman Güvenlik Anahtarını giriniz (Varsayılan: COD2026):");
        if (authKey !== "COD2026" && authKey !== "MENTOR2026") {
            alert("❌ Yetkisiz İşlem: Geçersiz güvenlik anahtarı! Normal öğrenciler danışman moduna geçemez.");
            return;
        }
        userProfile.originalRole = 'danisman';
        userProfile.isMentorAccount = true;
    }

    const isCurrentlyInMentorMode = (userProfile.role === 'danisman' && document.body.classList.contains('mentor-mode'));

    if (isCurrentlyInMentorMode) {
        userProfile.role = 'ogrenci';
        userProfile.originalRole = 'danisman';
        userProfile.isMentorAccount = true;
        saveUserProfileToStorage();
        applyRoleUI('ogrenci');

        const currentLangKey = getLanguageKey(selectedLang || (userProfile && userProfile.selectedLanguage) || 'html');
        if (typeof setCourseDataForLang === 'function') {
            courseData = setCourseDataForLang(currentLangKey);
        }
        updateActiveLanguageBadge();
        renderRoadmap();
        switchView('map');
    } else {
        userProfile.role = 'danisman';
        userProfile.originalRole = 'danisman';
        userProfile.isMentorAccount = true;
        saveUserProfileToStorage();
        applyRoleUI('danisman');
        switchView('projects');
    }
}

function startMentorApp() {
    userProfile.role = 'danisman';
    userProfile.originalRole = 'danisman';
    userProfile.isMentorAccount = true;
    userProfile.isLoggedIn = true;
    saveUserProfileToStorage();
    
    document.getElementById("landing").classList.add("hidden");
    document.getElementById("onboarding").classList.add("hidden");
    document.getElementById("dashboard").classList.remove("hidden");

    // Mentör arayüzünü uygula ve öğrenci ders butonlarını gizle
    applyRoleUI('danisman');

    // Doğrudan Projeler & Ekip Yönetim ekranını aç
    switchView('projects');
    
    // Cod+ konuşma balonuna mentör karşılama mesajı koy
    const speech = document.getElementById("codplus-speech");
    if (speech) {
        speech.innerText = `"Hoş geldiniz Danışmanım! COD+ ekosistemine uzmanlığınızla katıldınız. Yeni proje başlatabilir, açık pozisyonlar oluşturabilir, görev atayabilir ve ekibinizi yönetebilirsiniz! 🚀"`;
    }
}

// ============================================================
// KALICI KULLANICI VERİTABANI YÖNETİMİ (USERS DATABASE)
// ============================================================
function getUsersDb() {
    // Eski mock Deniz kayıtlarını ve önbelleği bir defaya mahsus temizle
    const dbCleaned = localStorage.getItem("codplus_db_clean_real_v1");
    if (!dbCleaned) {
        try {
            localStorage.removeItem("codplus_users_db");
            localStorage.removeItem("codplus_user_profile");
            localStorage.removeItem("codplus_active_view");
            localStorage.setItem("codplus_db_clean_real_v1", "true");
        } catch(e) {}
    }

    let db = {};
    const saved = localStorage.getItem("codplus_users_db");
    if (saved) {
        try { db = JSON.parse(saved); } catch(e) { db = {}; }
    }

    // Eski mock hesapları sil
    if (db['ogrenci@codplus.com']) delete db['ogrenci@codplus.com'];
    if (db['danisman@codplus.com']) delete db['danisman@codplus.com'];

    // Gerçek Veritabanı Kullanıcıları (PostgreSQL users tablosu ile %100 birebir)
    let needsSave = false;

    // 1. Suzan (Danışman / Mentör)
    const suzanTemplate = {
        password: '123456',
        username: 'Suzan',
        name: 'Suzan',
        role: 'danisman',
        originalRole: 'danisman',
        isMentorAccount: true,
        level: 'Uzman',
        xp: 2500,
        gems: 350,
        streak: 12,
        educationLevel: 'Yüksek Lisans / Doktora',
        mentorLevel: 'Yüksek Lisans / Doktora',
        department: 'Yazılım Mimarisi',
        domain: 'fullstack',
        languages: 'C#, Python, SQL, JavaScript',
        projects: 'COD+ TÜBİTAK 2242 Yazılım Mimarisi',
        bio: 'Yazılım Mimarisi, Temiz Kod ve Mentörlük Rehberliği.',
        avatar: '👩‍🏫',
        hasCompletedOnboarding: true,
        isLoggedIn: false
    };

    db['szn.ozer1905@mail.com'] = { ...suzanTemplate, email: 'szn.ozer1905@mail.com', ...(db['szn.ozer1905@mail.com'] || {}) };
    db['szn.ozer1905@mail.com'].username = 'Suzan';
    db['szn.ozer1905@mail.com'].name = 'Suzan';
    if (!db['szn.ozer1905@mail.com'].role) db['szn.ozer1905@mail.com'].role = 'danisman';
    db['szn.ozer1905@mail.com'].originalRole = 'danisman';
    db['szn.ozer1905@mail.com'].isMentorAccount = true;
    db['szn.ozer1905@mail.com'].level = 'Uzman';
    db['szn.ozer1905@mail.com'].xp = 2500;
    db['szn.ozer1905@mail.com'].educationLevel = 'Yüksek Lisans / Doktora';
    db['szn.ozer1905@mail.com'].department = 'Yazılım Mimarisi';
    db['szn.ozer1905@mail.com'].bio = 'Yazılım Mimarisi, Temiz Kod ve Mentörlük Rehberliği.';

    const existingGmailRole = db['szn.ozer1905@gmail.com'] && db['szn.ozer1905@gmail.com'].role;
    db['szn.ozer1905@gmail.com'] = { ...db['szn.ozer1905@mail.com'], email: 'szn.ozer1905@gmail.com' };
    if (existingGmailRole) db['szn.ozer1905@gmail.com'].role = existingGmailRole;
    needsSave = true;

    // 2. Esma (Öğrenci)
    const esmaTemplate = {
        password: '123456',
        username: 'Esma',
        name: 'Esma',
        role: 'ogrenci',
        originalRole: 'ogrenci',
        isMentorAccount: false,
        level: 'Çırak',
        xp: 150,
        gems: 60,
        streak: 3,
        selectedLanguage: 'HTML',
        unlockedLevel: 2,
        educationLevel: 'Üniversite',
        department: 'Bilgisayar Mühendisliği',
        domain: 'frontend',
        languages: 'HTML5, CSS3, JavaScript',
        projects: 'Web Geliştirme ve COD+ Haritası',
        bio: 'Bilgisayar Mühendisliği öğrencisi ve hevesli frontend geliştirici.',
        avatar: '👩‍💻',
        hasCompletedOnboarding: true,
        isLoggedIn: false
    };

    db['esmak6327@mail.com'] = { ...esmaTemplate, email: 'esmak6327@mail.com', ...(db['esmak6327@mail.com'] || {}) };
    db['esmak6327@mail.com'].username = 'Esma';
    db['esmak6327@mail.com'].name = 'Esma';
    db['esmak6327@mail.com'].role = 'ogrenci';
    db['esmak6327@mail.com'].originalRole = 'ogrenci';
    db['esmak6327@mail.com'].isMentorAccount = false;
    db['esmak6327@mail.com'].level = 'Çırak';
    db['esmak6327@mail.com'].xp = 150;
    db['esmak6327@mail.com'].educationLevel = 'Üniversite';
    db['esmak6327@mail.com'].department = 'Bilgisayar Mühendisliği';
    db['esmak6327@mail.com'].bio = 'Bilgisayar Mühendisliği öğrencisi ve hevesli frontend geliştirici.';

    db['esmak6327@gmail.com'] = { ...db['esmak6327@mail.com'], email: 'esmak6327@gmail.com' };

    // 3. ali_muhendis
    if (!db['ali@codplus.edu']) {
        db['ali@codplus.edu'] = {
            email: 'ali@codplus.edu',
            password: 'guvenli_yeni_sifre_hash',
            username: 'ali_muhendis',
            name: 'ali_muhendis',
            role: 'ogrenci',
            originalRole: 'ogrenci',
            level: 'Cirak',
            xp: 100,
            educationLevel: 'Üniversite',
            department: 'Bilgisayar Mühendisliği',
            hasCompletedOnboarding: true,
            isLoggedIn: false
        };
        needsSave = true;
    }

    // 4. burak_coder
    if (!db['burak@codplus.edu']) {
        db['burak@codplus.edu'] = {
            email: 'burak@codplus.edu',
            password: 'default_hash',
            username: 'burak_coder',
            name: 'burak_coder',
            role: 'ogrenci',
            originalRole: 'ogrenci',
            level: 'Çırak',
            xp: 100,
            educationLevel: 'Üniversite',
            department: 'Bilgisayar Mühendisliği',
            hasCompletedOnboarding: true,
            isLoggedIn: false
        };
        needsSave = true;
    }

    // 5. selin_dev
    if (!db['selin@codplus.edu']) {
        db['selin@codplus.edu'] = {
            email: 'selin@codplus.edu',
            password: 'default_hash',
            username: 'selin_dev',
            name: 'selin_dev',
            role: 'ogrenci',
            originalRole: 'ogrenci',
            level: 'Çırak',
            xp: 150,
            educationLevel: 'Üniversite',
            department: 'Bilgisayar Mühendisliği',
            hasCompletedOnboarding: true,
            isLoggedIn: false
        };
        needsSave = true;
    }

    // 6. Ayşe Kaya
    if (!db['ayse.kaya@gmail.com']) {
        db['ayse.kaya@gmail.com'] = {
            email: 'ayse.kaya@gmail.com',
            password: 'OAUTH_TOKEN_SECURE',
            username: 'Ayse Kaya',
            name: 'Ayse Kaya',
            role: 'ogrenci',
            originalRole: 'ogrenci',
            level: 'Çırak',
            xp: 100,
            educationLevel: 'Üniversite',
            department: 'Endüstri Mühendisliği',
            hasCompletedOnboarding: true,
            isLoggedIn: false
        };
        needsSave = true;
    }

    // 7. Dr. Hakan Danışman
    if (!db['hakan@universite.edu.tr']) {
        db['hakan@universite.edu.tr'] = {
            email: 'hakan@universite.edu.tr',
            password: 'hash123',
            username: 'dr_hakan_hoca',
            name: 'dr_hakan_hoca',
            role: 'danisman',
            originalRole: 'danisman',
            isMentorAccount: true,
            level: 'Uzman',
            xp: 2500,
            educationLevel: 'Doktora',
            mentorLevel: 'Akademisyen / Eğitmen',
            department: 'Bilgisayar Mühendisliği',
            hasCompletedOnboarding: true,
            isLoggedIn: false
        };
        needsSave = true;
    }

    if (needsSave) {
        try { localStorage.setItem("codplus_users_db", JSON.stringify(db)); } catch(e) {}
    }
    return db;
}

function saveUserToDb(email, data) {
    if (!email) return;
    const db = getUsersDb();
    const key = email.toLowerCase().trim();
    db[key] = {
        ...db[key],
        ...data,
        lastLogin: Date.now()
    };
    localStorage.setItem("codplus_users_db", JSON.stringify(db));
}

function getUserByEmail(email) {
    if (!email) return null;
    const db = getUsersDb();
    const clean = email.toLowerCase().trim();
    if (db[clean]) return db[clean];

    // Domain veya prefix eşleşmesi (szn.ozer1905@gmail.com <-> szn.ozer1905@mail.com veya esmak6327)
    const userPrefix = clean.split('@')[0];
    for (const key in db) {
        if (key.split('@')[0] === userPrefix) {
            return db[key];
        }
    }
    return null;
}

let currentSocialProvider = 'Google';

function handleSocialLogin(provider) {
    currentSocialProvider = provider;
    openSocialAuthModal(provider);
}

function openSocialAuthModal(provider) {
    currentSocialProvider = provider;
    const isGoogle = provider.toLowerCase() === 'google';

    const loginEmailInput = document.querySelector("#login-form input[type='email']");
    const regEmailInput = document.getElementById("reg-email");
    const regNameInput = document.getElementById("reg-name");

    const preferredEmail = (loginEmailInput && loginEmailInput.value.trim()) ||
                           (regEmailInput && regEmailInput.value.trim()) ||
                           (userProfile && userProfile.email) ||
                           "";

    let preferredName = (regNameInput && regNameInput.value.trim()) || "";
    if (!preferredName && preferredEmail) {
        const dbUser = getUserByEmail(preferredEmail);
        if (dbUser) preferredName = dbUser.username || dbUser.name || "";
    }
    if (!preferredName && userProfile) {
        preferredName = userProfile.username || userProfile.name || "";
        if (preferredName.toLowerCase().includes("szn.ozer")) preferredName = "Suzan";
    }

    const modal = document.getElementById("social-auth-modal");
    const titleEl = document.getElementById("social-modal-title");
    const emailInput = document.getElementById("social-email");
    const nameInput = document.getElementById("social-name");
    const eduInput = document.getElementById("social-education");

    if (titleEl) {
        titleEl.innerHTML = `<i class="fa-brands fa-${isGoogle ? 'google' : 'apple'}" style="color:${isGoogle ? '#ef4444' : '#ffffff'};"></i> ${provider} ile Hızlı Kayıt / Giriş`;
    }
    if (emailInput) {
        emailInput.value = preferredEmail;
        emailInput.readOnly = false;
        emailInput.placeholder = isGoogle ? "ornek@gmail.com" : "ornek@icloud.com";
    }
    if (nameInput) {
        nameInput.value = preferredName;
        nameInput.placeholder = "Adınız ve Soyadınız";
    }
    if (eduInput && userProfile && userProfile.educationLevel) {
        eduInput.value = userProfile.educationLevel;
    }

    if (modal) modal.classList.remove("hidden");
}

function closeSocialAuthModal() {
    const modal = document.getElementById("social-auth-modal");
    if (modal) modal.classList.add("hidden");
}

function submitSocialAuth() {
    const name = document.getElementById("social-name") ? document.getElementById("social-name").value.trim() : "";
    const email = document.getElementById("social-email") ? document.getElementById("social-email").value.trim().toLowerCase() : "";
    const edu = document.getElementById("social-education") ? document.getElementById("social-education").value : "Üniversite";
    const role = document.getElementById("social-role") ? document.getElementById("social-role").value : "ogrenci";

    if (!email) {
        alert("Lütfen geçerli bir e-posta adresi giriniz.");
        return;
    }

    const isMentor = (role === 'danisman');
    const existing = getUserByEmail(email);

    if (existing) {
        const loadedName = existing.username || existing.name || (name && !name.toLowerCase().includes('szn.ozer') ? name : "") || email.split('@')[0];
        userProfile = {
            ...createDefaultUserProfile(),
            ...existing,
            email: email,
            username: loadedName,
            name: loadedName,
            authProvider: currentSocialProvider,
            isLoggedIn: true
        };
        userName = loadedName;
        selectedLang = userProfile.selectedLanguage || 'HTML';
        unlockedLevel = userProfile.unlockedLevel || 1;
        userXp = userProfile.xp !== undefined ? userProfile.xp : userXp;
        userGems = userProfile.gems !== undefined ? userProfile.gems : userGems;
        userStreak = userProfile.streak !== undefined ? userProfile.streak : userStreak;
        if (userProfile.hearts !== undefined) userHearts = userProfile.hearts;
        if (userProfile.heartMistakeCount !== undefined) heartMistakeCount = userProfile.heartMistakeCount;
        if (userProfile.nextHeartAt !== undefined) nextHeartAt = userProfile.nextHeartAt;

        saveUserProfileToStorage();
        closeSocialAuthModal();

        if (userProfile.role === 'danisman') {
            startMentorApp();
        } else {
            startApp();
        }
        alert(`👋 Hoş geldiniz, ${userName}! ${currentSocialProvider} ile giriş başarıyla tamamlandı.`);
        return;
    }

    // Yeni kullanıcı
    const finalName = name || email.split('@')[0];
    userProfile = {
        ...createDefaultUserProfile(),
        username: finalName,
        name: finalName,
        email: email,
        educationLevel: edu,
        mentorLevel: isMentor ? edu : "",
        role: role,
        originalRole: role,
        isMentorAccount: isMentor,
        department: isMentor ? "Fullstack Mimarisi" : "",
        domain: isMentor ? "fullstack" : "frontend",
        authProvider: currentSocialProvider,
        isLoggedIn: true,
        xp: isMentor ? 2500 : 100,
        gems: isMentor ? 350 : 50,
        streak: 1,
        level: isMentor ? "Kıdemli Mimar & Mentör" : "Çırak",
        friends: []
    };

    userName = finalName;
    saveUserProfileToStorage();
    saveUserToDb(email, userProfile);
    closeSocialAuthModal();

    if (isMentor) {
        startMentorApp();
        return;
    }

    const greet = document.getElementById("greeting-title");
    if (greet) greet.innerText = `Harika, ${userName}!`;
    startOnboarding();
    nextStep(2);
}

function mockSocialLogin(provider) {
    handleSocialLogin(provider);
}

function showStep(stepId) {
    const steps = document.querySelectorAll(".ob-step");
    steps.forEach(s => s.classList.add("hidden"));
    const target = document.getElementById(stepId);
    if (target) target.classList.remove("hidden");
}

function nextStep(stepNum) {
    showStep(`step-${stepNum}`);
    const dots = document.querySelectorAll(".step-dot");
    dots.forEach((d, i) => {
        if (i < stepNum) d.classList.add("active");
        else d.classList.remove("active");
    });
}

function goToDirectLanguageSelect() {
    showStep("step-lang-select");
}

function getLanguageKey(lang) {
    if (!lang) return 'html';
    const l = lang.toLowerCase();
    if (l.includes('html')) return 'html';
    if (l.includes('css')) return 'css';
    if (l.includes('js') || l.includes('javascript')) return 'javascript';
    if (l.includes('py') || l.includes('python')) return 'python';
    if (l.includes('c#') || l.includes('csharp')) return 'csharp';
    if (l.includes('sql')) return 'sql';
    if (l.includes('c++') || l.includes('cpp')) return 'cpp';
    return 'html';
}

function onLanguageSelected(lang) {
    selectedLang = lang;
    userProfile.selectedLanguage = lang;
    
    // Header ve açıklamaları seçilen dile göre güncelle
    const heading = document.getElementById("exp-lang-heading");
    const sub = document.getElementById("exp-lang-sub");
    const zeroDesc = document.getElementById("exp-zero-desc");
    const existDesc = document.getElementById("exp-exist-desc");
    
    if (heading) heading.innerText = `${lang} Deneyimin Nedir?`;
    if (sub) sub.innerText = `Bu dil (${lang}) hakkında önceden bilgin var mı, yoksa sıfırdan mı başlıyorsun?`;
    if (zeroDesc) zeroDesc.innerText = `Daha önce hiç ${lang} yazmadım. (1. temel seviyeden başla)`;
    if (existDesc) existDesc.innerText = `Temel veya orta düzey ${lang} kavramlarına hakimim. (Düzeyini tespit et)`;
    
    showStep("step-lang-experience");
}

function chooseZeroExperience() {
    unlockedLevel = 1;
    userProfile.unlockedLevel = 1;
    userProfile.selectedLanguage = selectedLang;
    userProfile.hasCompletedOnboarding = true;
    userProfile.isLoggedIn = true;
    saveUserProfileToStorage();
    
    startApp();
    const speech = document.getElementById("codplus-speech");
    if (speech) {
        speech.innerText = `"Harika bir seçim! ${selectedLang} eğitimine 1. temel seviyeden başladın. Hadi ilk adımı birlikte atalım! 🚀"`;
    }
}

// Seviye Tespit Sınavı Durumu
let ptQuestions = [];
let ptCurrentIndex = 0;
let ptScore = 0;

function chooseExistingExperience() {
    showStep("step-test");
    const quizBox = document.getElementById("ptest-quiz-box");
    const resCard = document.getElementById("ptest-result-card");
    if (quizBox) quizBox.style.display = "block";
    if (resCard) resCard.style.display = "none";

    const langKey = getLanguageKey(selectedLang);
    let pool = (typeof quizBank !== 'undefined' && quizBank[langKey]) ? [...quizBank[langKey]] : [];
    
    if (pool.length === 0 && typeof placementExams !== 'undefined') {
        const fallback = placementExams.find(e => e.lang.toLowerCase() === langKey);
        if (fallback) pool = fallback.questions.map(q => ({ question: q.q, options: q.options, correctIndex: q.correct }));
    }

    // Kapsamlı ve adil değerlendirme için 10 soru seçilir
    pool.sort(() => 0.5 - Math.random());
    ptQuestions = pool.slice(0, 10);
    ptCurrentIndex = 0;
    ptScore = 0;

    renderDiagnosticQuestion();
}

function renderDiagnosticQuestion() {
    if (ptCurrentIndex >= ptQuestions.length) {
        finishPlacementTest();
        return;
    }

    const q = ptQuestions[ptCurrentIndex];
    const langEl = document.getElementById("ptest-lang");
    const progEl = document.getElementById("ptest-progress");
    const qEl = document.getElementById("ptest-question");
    const optsContainer = document.getElementById("ptest-options");
    const feedback = document.getElementById("ptest-feedback");
    const nextBtn = document.getElementById("ptest-next-btn");

    if (langEl) langEl.innerText = `${selectedLang} Seviye Tespit Testi`;
    if (progEl) progEl.innerText = `Soru ${ptCurrentIndex + 1} / ${ptQuestions.length}`;
    if (qEl) qEl.innerText = q.question;
    if (feedback) feedback.innerText = "";
    if (nextBtn) nextBtn.classList.add("hidden");

    if (optsContainer) {
        optsContainer.innerHTML = "";
        const letters = ["A", "B", "C", "D"];
        q.options.forEach((optText, optIdx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "duel-opt-btn";
            btn.style.cssText = "text-align:left; padding:14px 16px; border-radius:14px; background:rgba(15,23,42,0.85); border:1px solid rgba(255,255,255,0.15); color:#f8fafc; cursor:pointer; font-size:14.5px; display:flex; align-items:center; gap:12px; transition:all 0.2s ease;";
            btn.innerHTML = `<strong style="color:#38bdf8; font-size:16px;">${letters[optIdx]})</strong> <span style="color:#f8fafc; font-size:15px; font-weight:500;">${escapeHtml(optText)}</span>`;
            btn.onclick = () => handleDiagnosticAnswer(optIdx, q.correctIndex);
            optsContainer.appendChild(btn);
        });
    }
}

function handleDiagnosticAnswer(selectedIdx, correctIdx) {
    const btns = document.querySelectorAll("#ptest-options .duel-opt-btn");
    btns.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === correctIdx) {
            btn.classList.add("correct");
            btn.style.borderColor = "#22c55e";
            btn.style.background = "rgba(34,197,94,0.2)";
        } else if (idx === selectedIdx) {
            btn.classList.add("wrong");
            btn.style.borderColor = "#ef4444";
            btn.style.background = "rgba(239,68,68,0.2)";
        }
    });

    const feedback = document.getElementById("ptest-feedback");
    const nextBtn = document.getElementById("ptest-next-btn");

    if (selectedIdx === correctIdx) {
        ptScore++;
        if (feedback) {
            feedback.innerText = "✅ Doğru cevap!";
            feedback.style.color = "#22c55e";
        }
    } else {
        if (feedback) {
            feedback.innerText = "❌ Yanlış cevap.";
            feedback.style.color = "#f43f5e";
        }
    }

    if (nextBtn) {
        nextBtn.innerText = (ptCurrentIndex + 1 >= ptQuestions.length) ? "Sonucu Gör" : "Sıradaki Soru";
        nextBtn.classList.remove("hidden");
    }
}

function nextPlacementStep() {
    ptCurrentIndex++;
    renderDiagnosticQuestion();
}

function finishPlacementTest() {
    const quizBox = document.getElementById("ptest-quiz-box");
    const resCard = document.getElementById("ptest-result-card");
    if (quizBox) quizBox.style.display = "none";
    if (resCard) resCard.style.display = "block";

    const iconEl = document.getElementById("ptest-result-icon");
    const titleEl = document.getElementById("ptest-result-title");
    const descEl = document.getElementById("ptest-result-desc");
    const badgeRow = document.getElementById("ptest-badge-row");

    const totalQ = ptQuestions.length || 10;

    if (ptScore >= 9) {
        unlockedLevel = 21;
        if (iconEl) iconEl.innerText = "🏆";
        if (titleEl) titleEl.innerText = "İleri Düzey Yetkinlik!";
        if (descEl) descEl.innerHTML = `<strong>Tebrikler! ${ptScore}/${totalQ} Doğru.</strong><br>${selectedLang} dilinde üstün başarı gösterdin! Temel ve orta seviyedeki ilk 20 dersi muaf saydık. Doğrudan <strong>21. İleri Seviyeden</strong> başlıyorsun!`;
        if (badgeRow) badgeRow.innerHTML = `<span style="background:rgba(34,197,94,0.2); border:1px solid #22c55e; color:#4ade80; padding:6px 14px; border-radius:20px; font-size:13px; font-weight:bold;">⚡ 20 Ders Muafiyeti (21. Seviye)</span>`;
    } else if (ptScore >= 7) {
        unlockedLevel = 15;
        if (iconEl) iconEl.innerText = "🌟";
        if (titleEl) titleEl.innerText = "Orta-İleri Düzey Tespit Edildi!";
        if (descEl) descEl.innerHTML = `<strong>Harika Başarı! ${ptScore}/${totalQ} Doğru.</strong><br>${selectedLang} dilinde temel ve orta seviye kavramlara çok iyi hakimsin. İlk 14 dersi muaf sayarak seni doğrudan <strong>15. Seviyeden</strong> başlatıyoruz!`;
        if (badgeRow) badgeRow.innerHTML = `<span style="background:rgba(56,189,248,0.2); border:1px solid #38bdf8; color:#38bdf8; padding:6px 14px; border-radius:20px; font-size:13px; font-weight:bold;">✨ 14 Ders Muafiyeti (15. Seviye)</span>`;
    } else if (ptScore >= 5) {
        unlockedLevel = 11;
        if (iconEl) iconEl.innerText = "⭐";
        if (titleEl) titleEl.innerText = "Orta Düzey Tespit Edildi!";
        if (descEl) descEl.innerHTML = `<strong>Güzel Başarı! ${ptScore}/${totalQ} Doğru.</strong><br>${selectedLang} dilinde temel konuları biliyorsun. İlk 10 dersi muaf sayarak seni doğrudan <strong>11. Seviyeden (2. Bölüm)</strong> başlatıyoruz!`;
        if (badgeRow) badgeRow.innerHTML = `<span style="background:rgba(56,189,248,0.2); border:1px solid #38bdf8; color:#38bdf8; padding:6px 14px; border-radius:20px; font-size:13px; font-weight:bold;">✨ 10 Ders Muafiyeti (11. Seviye)</span>`;
    } else if (ptScore >= 3) {
        unlockedLevel = 6;
        if (iconEl) iconEl.innerText = "💡";
        if (titleEl) titleEl.innerText = "Temel-Gelişim Düzeyi";
        if (descEl) descEl.innerHTML = `<strong>İyi Başlangıç! ${ptScore}/${totalQ} Doğru.</strong><br>${selectedLang} dilinin ilk temellerine aşinasın. İlk 5 dersi muaf sayarak seni <strong>6. Seviyeden</strong> başlatıyoruz.`;
        if (badgeRow) badgeRow.innerHTML = `<span style="background:rgba(250,204,21,0.2); border:1px solid #facc15; color:#facc15; padding:6px 14px; border-radius:20px; font-size:13px; font-weight:bold;">🎯 5 Ders Muafiyeti (6. Seviye)</span>`;
    } else {
        unlockedLevel = 1;
        if (iconEl) iconEl.innerText = "🌱";
        if (titleEl) titleEl.innerText = "Temel Düzey Belirlendi";
        if (descEl) descEl.innerHTML = `Skor: ${ptScore}/${totalQ}. Eksik konu kalmaması ve ${selectedLang} dilini en sağlam temellerle öğrenmen için seni <strong>1. seviyeden</strong> başlatıyoruz. Başarılar!`;
        if (badgeRow) badgeRow.innerHTML = `<span style="background:rgba(250,204,21,0.2); border:1px solid #facc15; color:#facc15; padding:6px 14px; border-radius:20px; font-size:13px; font-weight:bold;">🎯 1. Seviye Başlangıcı</span>`;
    }

    userProfile.selectedLanguage = selectedLang;
    userProfile.unlockedLevel = unlockedLevel;
    userProfile.hasCompletedOnboarding = true;
    userProfile.isLoggedIn = true;
    saveUserProfileToStorage();
}

function startAppFromPlacement() {
    startApp();
    const speech = document.getElementById("codplus-speech");
    if (speech) {
        if (unlockedLevel > 1) {
            speech.innerText = `"Tebrikler! Seviye tespit sınavı sonucunda bildiğin dersleri geçtin ve ${unlockedLevel}. seviyeden başladın! 🚀"`;
        } else {
            speech.innerText = `"Harika bir başlangıç! ${selectedLang} eğitimine 1. seviyeden başladın. Hadi ilk adımı atalım! 🚀"`;
        }
    }
}


function startApp() {
    if (userProfile && userProfile.mustChangePassword) {
        const forceModal = document.getElementById("force-password-change-modal");
        if (forceModal) {
            forceModal.classList.remove("hidden");
            return;
        }
    }

    userProfile.isLoggedIn = true;
    saveUserProfileToStorage();

    document.getElementById("landing").classList.add("hidden");
    document.getElementById("onboarding").classList.add("hidden");
    document.getElementById("dashboard").classList.remove("hidden");

    applyRoleUI(userProfile.role || 'ogrenci');

    if (userProfile.role === 'danisman') {
        switchView('projects');
        return;
    }

    const currentLangKey = getLanguageKey(selectedLang || (userProfile && userProfile.selectedLanguage) || 'html');
    if (typeof setCourseDataForLang === 'function') {
        courseData = setCourseDataForLang(currentLangKey);
    }
    
    updateActiveLanguageBadge();
    renderRoadmap();
}



function handleLogin(e) {
    if (e) e.preventDefault();
    const emailInput = document.querySelector("#login-form input[type='email']");
    const passInput = document.getElementById("login-pass");
    const enteredEmail = emailInput ? emailInput.value.trim().toLowerCase() : "";
    const enteredPass = passInput ? passInput.value.trim() : "";

    if (!enteredEmail) {
        alert("Lütfen e-posta adresinizi giriniz.");
        return;
    }

    const existing = getUserByEmail(enteredEmail);
    if (existing) {
        if (existing.password && enteredPass && existing.password !== enteredPass) {
            alert("❌ Hatalı şifre girdiniz! Lütfen şifrenizi kontrol ediniz.");
            return;
        }
        const loadedName = existing.username || existing.name || enteredEmail.split('@')[0];
        userProfile = {
            ...createDefaultUserProfile(),
            ...existing,
            email: enteredEmail,
            username: loadedName,
            name: loadedName,
            isLoggedIn: true
        };
        userName = loadedName;
        selectedLang = userProfile.selectedLanguage || selectedLang;
        unlockedLevel = userProfile.unlockedLevel || unlockedLevel;
        userXp = userProfile.xp !== undefined ? userProfile.xp : userXp;
        userGems = userProfile.gems !== undefined ? userProfile.gems : userGems;
        userStreak = userProfile.streak !== undefined ? userProfile.streak : userStreak;
        if (userProfile.hearts !== undefined) userHearts = userProfile.hearts;
        if (userProfile.heartMistakeCount !== undefined) heartMistakeCount = userProfile.heartMistakeCount;
        if (userProfile.nextHeartAt !== undefined) nextHeartAt = userProfile.nextHeartAt;
        saveUserProfileToStorage();
    } else {
        const cleanName = enteredEmail.split('@')[0];
        const formattedName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
        userProfile = {
            ...createDefaultUserProfile(),
            username: formattedName,
            name: formattedName,
            email: enteredEmail,
            password: enteredPass,
            educationLevel: "Üniversite",
            department: "",
            domain: "frontend",
            languages: "",
            projects: "",
            bio: "",
            avatar: "🧑‍💻",
            role: 'ogrenci',
            originalRole: 'ogrenci',
            isMentorAccount: false,
            isLoggedIn: true,
            xp: 100,
            gems: 50,
            streak: 1,
            level: "Çırak",
            friends: []
        };
        userName = formattedName;
        saveUserProfileToStorage();
        saveUserToDb(enteredEmail, userProfile);
    }

    // Backend SQLite sunucusuna asenkron bildir (sunucu aciksa oturumu kaydeder)
    try {
        fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: userProfile.email,
                password: enteredPass,
                name: userProfile.username || userProfile.name,
                role: userProfile.role || 'ogrenci'
            })
        }).catch(() => {});
    } catch(err) {}

    // Geçici şifre ile girildiyse veya mustChangePassword true ise
    if (userProfile.mustChangePassword || (userProfile.tempPassword && enteredPass === userProfile.tempPassword)) {
        userProfile.mustChangePassword = true;
        saveUserProfileToStorage();
        const forceModal = document.getElementById("force-password-change-modal");
        if (forceModal) {
            forceModal.classList.remove("hidden");
            return;
        }
    }

    if (userProfile.role === 'danisman') {
        startMentorApp();
    } else {
        startApp();
    }
}

let currentActiveView = 'map';
let previousActiveView = 'map';

function switchView(viewName) {
    // Danışman modundayken öğrenci ekranlarına (harita, lesson, ide, el kitabı) girilmesini engelle
    if (userProfile && userProfile.role === 'danisman' && (viewName === 'map' || viewName === 'lesson' || viewName === 'ide' || viewName === 'ide-sandbox' || viewName === 'book')) {
        viewName = 'projects';
    }

    if (viewName === 'ide-sandbox') {
        viewName = 'ide';
    }

    if (viewName === 'lesson' && !window._inStartLesson) {
        const savedLessonId = currentLessonId || parseInt(localStorage.getItem("codplus_active_lesson_id"), 10) || unlockedLevel || 1;
        startLesson(savedLessonId);
        return;
    }

    if (currentActiveView && currentActiveView !== viewName) {
        previousActiveView = currentActiveView;
    }
    currentActiveView = viewName;
    try {
        localStorage.setItem("codplus_active_view", viewName);
    } catch(e) {}

    const panels = document.querySelectorAll(".view-panel");
    panels.forEach(p => {
        p.classList.add("hidden");
    });
    
    const navs = document.querySelectorAll(".nav-item");
    navs.forEach(n => n.classList.remove("active"));
    
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.remove("hidden");

    if (viewName !== 'lesson' && ideOutputSessions.lesson.active) {
        suspendIdeOutput('lesson', 'view_left');
    }
    if (viewName !== 'ide' && ideOutputSessions.sandbox.active) {
        suspendIdeOutput('sandbox', 'view_left');
    }
    
    const navBtn = document.getElementById(viewName === 'lesson' ? 'nav-btn-map' : `nav-btn-${viewName}`);
    if (navBtn) navBtn.classList.add("active");

    if (viewName === 'ide') {
        // Bireysel Kod Deneme (Web IDE): Tüm dillerin sekmelerini göster ve serbest editörü yükle
        const tabs = document.querySelectorAll("#sandbox-lang-tabs .ide-tab");
        tabs.forEach(tab => {
            tab.style.display = "inline-flex";
        });
        if (typeof switchSandboxLang === 'function') {
            switchSandboxLang(activeSandboxLang || 'HTML');
        }
        applyResponsiveIdeLayout(false);
    } else if (viewName === 'lesson') {
        applyResponsiveIdeLayout(true);
    } else if (viewName === 'map') {
        const currentLangKey = getLanguageKey(selectedLang || (userProfile && userProfile.selectedLanguage) || 'html');
        if (typeof setCourseDataForLang === 'function') {
            courseData = setCourseDataForLang(currentLangKey);
        }
        updateActiveLanguageBadge();
        renderRoadmap();
        setTimeout(() => {
            scrollToActiveLesson(currentLessonId || unlockedLevel);
        }, 120);
    } else if (viewName === 'book') {
        if (currentPdfLang) {
            renderPdfBook(currentPdfLang);
        } else {
            closePdfReader();
        }
    } else if (viewName === 'projects') {
        renderProjects();
    } else if (viewName === 'tasks') {
        renderTasks();
    }

    if (typeof syncAiWidgetIdentity === "function") {
        syncAiWidgetIdentity();
    }
    updateMentorQuickToggleBtn();
}

function goBackToMain() {
    if (userProfile && userProfile.role === 'danisman') {
        switchView('projects');
    } else {
        switchView('map');
    }
}

function goBackPreviousView() {
    if (previousActiveView && previousActiveView !== currentActiveView) {
        switchView(previousActiveView);
    } else {
        goBackToMain();
    }
}

const IDE_OUTPUT_IDLE_TIMEOUT_MS = 150000; // 2,5 dakika boşta kalınca veri ve kaynak tasarrufu için çıktı ekranını durdur
const IDE_OUTPUT_WARNING_BEFORE_MS = 30000; // Kapanmadan 30 saniye önce geri sayım uyarısı göster

const ideOutputSessions = {
    lesson: { active: false, suspended: false, lastActivityAt: 0, idleTimer: null, warnTimer: null, countdownInterval: null },
    sandbox: { active: false, suspended: false, lastActivityAt: 0, idleTimer: null, warnTimer: null, countdownInterval: null }
};

function getIdeOutputDom(sessionKey) {
    if (sessionKey === 'lesson') {
        return {
            viewId: 'view-lesson',
            frame: document.getElementById('lesson-output-frame'),
            consoleEl: document.getElementById('lesson-output-console'),
            aiLinesEl: document.getElementById('lesson-output-ai-lines'),
            sleepPanel: document.getElementById('lesson-output-sleep-panel'),
            sleepReasonEl: document.getElementById('lesson-output-sleep-reason'),
            badgeEl: document.getElementById('lesson-output-badge'),
            idlePillEl: document.getElementById('lesson-output-idle-pill'),
            editorEl: document.getElementById('lesson-code-editor'),
            outputPanelEl: document.querySelector('#view-lesson .ide-output-panel')
        };
    }
    return {
        viewId: 'view-ide',
        frame: document.getElementById('output-frame'),
        consoleEl: document.getElementById('output-console'),
        aiLinesEl: document.getElementById('output-ai-lines'),
        sleepPanel: document.getElementById('sandbox-output-sleep-panel'),
        sleepReasonEl: document.getElementById('sandbox-output-sleep-reason'),
        badgeEl: document.getElementById('output-engine-badge'),
        idlePillEl: document.getElementById('sandbox-output-idle-pill'),
        editorEl: document.getElementById('code-editor'),
        outputPanelEl: document.querySelector('#view-ide .ide-output-panel')
    };
}

function clearIdeOutputTimers(sessionKey) {
    const session = ideOutputSessions[sessionKey];
    if (!session) return;
    if (session.idleTimer) {
        clearTimeout(session.idleTimer);
        session.idleTimer = null;
    }
    if (session.warnTimer) {
        clearTimeout(session.warnTimer);
        session.warnTimer = null;
    }
    if (session.countdownInterval) {
        clearInterval(session.countdownInterval);
        session.countdownInterval = null;
    }
    const { idlePillEl } = getIdeOutputDom(sessionKey);
    if (idlePillEl) {
        idlePillEl.classList.add('hidden');
        idlePillEl.innerText = '';
    }
}

function suspendIdeOutput(sessionKey, reason = 'idle') {
    const session = ideOutputSessions[sessionKey];
    if (!session) return;

    clearIdeOutputTimers(sessionKey);
    session.active = false;
    session.suspended = true;

    const { frame, consoleEl, aiLinesEl, sleepPanel, sleepReasonEl, badgeEl } = getIdeOutputDom(sessionKey);
    if (frame) {
        try {
            frame.src = 'about:blank';
        } catch (e) {}
        frame.style.display = 'none';
    }
    if (consoleEl) {
        consoleEl.innerHTML = '';
        consoleEl.style.display = 'none';
    }
    if (aiLinesEl) {
        aiLinesEl.innerHTML = '';
        aiLinesEl.style.display = 'none';
    }
    if (sleepReasonEl) {
        sleepReasonEl.innerText = reason === 'view_left'
            ? 'Başka bir ekrana geçildiği için veri ve kaynak tasarrufu amacıyla çıktı ekranı durduruldu.'
            : '2,5 dakika boyunca işlem yapılmadığı için veri ve kaynak tasarrufu amacıyla çalışma durduruldu.';
    }
    if (sleepPanel) {
        sleepPanel.style.display = 'flex';
    }
    if (badgeEl) {
        badgeEl.innerText = 'Uyku Modu';
        badgeEl.style.color = '#fbbf24';
        badgeEl.style.background = 'rgba(245, 158, 11, 0.14)';
        badgeEl.style.borderColor = 'rgba(245, 158, 11, 0.4)';
    }
}

function markIdeOutputActive(sessionKey) {
    const session = ideOutputSessions[sessionKey];
    if (!session) return;

    const { sleepPanel, idlePillEl } = getIdeOutputDom(sessionKey);
    if (sleepPanel) sleepPanel.style.display = 'none';

    clearIdeOutputTimers(sessionKey);
    session.active = true;
    session.suspended = false;
    session.lastActivityAt = Date.now();

    const warnDelay = Math.max(1000, IDE_OUTPUT_IDLE_TIMEOUT_MS - IDE_OUTPUT_WARNING_BEFORE_MS);
    session.warnTimer = setTimeout(() => {
        if (!session.active || session.suspended) return;
        const updatePill = () => {
            if (!session.active || session.suspended) return;
            const remainingSec = Math.max(0, Math.ceil((session.lastActivityAt + IDE_OUTPUT_IDLE_TIMEOUT_MS - Date.now()) / 1000));
            if (idlePillEl) {
                idlePillEl.classList.remove('hidden');
                idlePillEl.innerText = `⏳ ${remainingSec}sn sonra kapanacak`;
            }
            if (remainingSec <= 0) {
                suspendIdeOutput(sessionKey, 'idle');
            }
        };
        updatePill();
        session.countdownInterval = setInterval(updatePill, 1000);
    }, warnDelay);

    session.idleTimer = setTimeout(() => {
        suspendIdeOutput(sessionKey, 'idle');
    }, IDE_OUTPUT_IDLE_TIMEOUT_MS);
}

function wakeIdeOutput(sessionKey, activateTimer = true) {
    const session = ideOutputSessions[sessionKey];
    if (!session) return;

    const { sleepPanel } = getIdeOutputDom(sessionKey);
    if (sleepPanel) sleepPanel.style.display = 'none';
    session.suspended = false;

    if (activateTimer) {
        markIdeOutputActive(sessionKey);
    } else {
        clearIdeOutputTimers(sessionKey);
        session.active = false;
    }
}

function touchIdeOutputActivity(sessionKey) {
    const session = ideOutputSessions[sessionKey];
    if (!session || !session.active || session.suspended) return;
    if (Date.now() - session.lastActivityAt < 1000) return;
    markIdeOutputActive(sessionKey);
}

function setupIdeOutputIdleWatchers() {
    if (window._ideOutputIdleWatchersBound) return;
    window._ideOutputIdleWatchersBound = true;

    ['lesson', 'sandbox'].forEach((sessionKey) => {
        const { editorEl, outputPanelEl } = getIdeOutputDom(sessionKey);
        if (outputPanelEl) {
            ['pointerdown', 'mousedown', 'wheel', 'touchstart', 'keydown', 'scroll'].forEach((evt) => {
                outputPanelEl.addEventListener(evt, () => touchIdeOutputActivity(sessionKey), { passive: true });
            });
        }
        if (editorEl) {
            ['input', 'keydown', 'pointerdown'].forEach((evt) => {
                editorEl.addEventListener(evt, () => touchIdeOutputActivity(sessionKey), { passive: true });
            });
        }
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) return;
        const now = Date.now();
        ['lesson', 'sandbox'].forEach((sessionKey) => {
            const session = ideOutputSessions[sessionKey];
            if (session && session.active && !session.suspended && (now - session.lastActivityAt) >= IDE_OUTPUT_IDLE_TIMEOUT_MS) {
                suspendIdeOutput(sessionKey, 'idle');
            }
        });
    });
}

function startIdeTimer() {
    markIdeOutputActive('sandbox');
}

// Aktif açık olan dijital kitap dili (başlangıçta null - karşılama ekranı açık)
let currentPdfLang = null;
let currentPdfZoom = 1.0;

function switchBookTab(langKey) {
    currentPdfLang = langKey;

    // Karşılama ekranını gizle, PDF okuyucu çerçevesini aç
    const welcomeScreen = document.getElementById("pdf-welcome-screen");
    const readerFrame = document.getElementById("pdf-reader-frame");
    if(welcomeScreen) welcomeScreen.style.display = "none";
    if(readerFrame) readerFrame.style.display = "flex";

    // Tüm sekme butonlarından active'i kaldır
    document.querySelectorAll(".book-tab").forEach(t => t.classList.remove("active"));
    
    // Tıklanan sekme butonunu aktif yap
    document.querySelectorAll(".book-tab").forEach(t => {
        const oc = t.getAttribute("onclick") || "";
        if(oc.includes(`'${langKey}'`)) t.classList.add("active");
    });

    // Arama kutusunu temizle
    const searchInput = document.getElementById("pdf-search-input");
    if(searchInput) searchInput.value = "";
    const counter = document.getElementById("pdf-search-counter");
    if(counter) counter.style.display = "none";

    // Zoom sıfırla
    currentPdfZoom = 1.0;
    applyPdfZoom();

    renderPdfBook(langKey);
}

function closePdfReader() {
    const readerFrame = document.getElementById("pdf-reader-frame");
    if(readerFrame && readerFrame.classList.contains("fullscreen")) {
        togglePdfFullscreen();
    }
    currentPdfLang = null;
    const welcomeScreen = document.getElementById("pdf-welcome-screen");
    if(welcomeScreen) welcomeScreen.style.display = "flex";
    if(readerFrame) readerFrame.style.display = "none";

    // Sekmelerdeki active'i kaldır
    document.querySelectorAll(".book-tab").forEach(t => t.classList.remove("active"));
}

function changePdfZoom(delta) {
    currentPdfZoom = Math.max(0.7, Math.min(1.5, currentPdfZoom + delta));
    applyPdfZoom();
}

function applyPdfZoom() {
    const sheet = document.getElementById("pdf-a5-sheet");
    const label = document.getElementById("pdf-zoom-label");
    if(!sheet) return;

    const baseWidth = 760;
    sheet.style.maxWidth = `${Math.round(baseWidth * currentPdfZoom)}px`;
    sheet.style.fontSize = `${14.5 * currentPdfZoom}px`;

    if(label) {
        label.textContent = `%${Math.round(currentPdfZoom * 100)}`;
    }
}



// Interaktif Kavisli Egitim Haritasi
function renderRoadmap() {
    const container = document.getElementById("roadmap-container");
    container.innerHTML = '';
    
    // SVG arka plan yolu için svg kapsayıcısı
    const svgEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svgEl.setAttribute("class", "roadmap-svg-bg");
    svgEl.id = "duo-roadmap-svg";
    svgEl.innerHTML = `
        <defs>
            <linearGradient id="duoPathGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="#10b981"/>
                <stop offset="100%" stop-color="#3b82f6"/>
            </linearGradient>
            <filter id="pathGlow">
                <feGaussianBlur stdDeviation="3" result="blur"/>
                <feMerge>
                    <feMergeNode in="blur"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>
        </defs>
        <path id="duo-base-path" fill="none" stroke="rgba(51, 65, 85, 0.4)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 8"/>
        <path id="duo-progress-path" fill="none" stroke="url(#duoPathGradient)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" filter="url(#pathGlow)"/>
    `;
    container.appendChild(svgEl);

    let currentUnit = 0;
    const xOffsets = [0, -180, -320, -420, -320, -160, 0, 160, 320, 420, 320, 180]; // Genişletilmiş ve alana yayılan estetik yılan ofsetleri
    let nodeIndexInLang = 0;

    const langKey = getLanguageKey(selectedLang || (userProfile && userProfile.selectedLanguage) || 'html');
    if (typeof setCourseDataForLang === 'function') {
        courseData = setCourseDataForLang(langKey);
    } else if (typeof getActiveCourseData === 'function') {
        courseData = getActiveCourseData(langKey);
    }

    const unitConfigsByLang = {
        html: {
            1: { title: 'HTML5 İskeleti & Temel Metinler', desc: 'DOCTYPE, html/head/body çatısı, meta/UTF-8, başlıklar, bağlantılar, listeler ve görseller.', badgeClass: 'banner-html' },
            2: { title: 'Kapsayıcılar, Tablolar & Formlar', desc: 'div/span, semantik tablolar, colspan/rowspan, erişilebilir formlar ve yerleşik HTML5 doğrulama.', badgeClass: 'banner-html' },
            3: { title: 'Semantik Mimari, Medya & Tam Sayfa', desc: 'header/nav/main/section/article/aside/footer, video/iframe, details/dialog, SEO/ARIA ve tam sayfa iskeleti.', badgeClass: 'banner-html' }
        },
        css: {
            1: { title: 'CSS3 Temelleri, Renkler & Tipografi', desc: 'Seçiciler, HEX/RGBA renkler, yazı tipleri, birimler, gradyanlar ve metin efektleri.', badgeClass: 'banner-css' },
            2: { title: 'Kutu Modeli & Flexbox (Satır/Sütun)', desc: 'Padding/margin, border-radius, display, flex-direction, hizalama, gap ve esnek satırlar.', badgeClass: 'banner-css' },
            3: { title: 'CSS Grid, Konumlandırma & Seçiciler', desc: '2B sütun/satır ızgaraları, auto-fit/span, position, z-index, :hover ve ::before/::after.', badgeClass: 'banner-css' },
            4: { title: 'Modern UI Efektleri, Animasyon & Tema', desc: 'Neon gölgeler, glassmorphism, filtreler, transition/transform, @keyframes, :root tema ve @media.', badgeClass: 'banner-css' }
        },
        javascript: {
            1: { title: 'JavaScript Temelleri & Fonksiyonlar', desc: 'Değişkenler, şablon metinler, operatörler, if/switch kararları, fonksiyonlar ve ok sözdizimi.', badgeClass: 'banner-js' },
            2: { title: 'Diziler, Nesneler & Veri İşleme', desc: 'Döngüler, forEach/map/filter/find/reduce, nesneler, destructuring/spread ve JSON.', badgeClass: 'banner-js' },
            3: { title: 'DOM, Olaylar & Tarayıcı API\'leri', desc: 'Seçiciler, içerik/stil/sınıf yönetimi, addEventListener, form, dinamik DOM, zamanlayıcı ve LocalStorage.', badgeClass: 'banner-js' },
            4: { title: 'Asenkron JS, Fetch API & Uygulama Mimarisi', desc: 'try/catch, scope/closure, Promise, async/await, fetch GET/POST, ES6 sınıflar ve state/render deseni.', badgeClass: 'banner-js' },
            5: { title: 'Modern ES6+ & Gerçek Uygulama Mimarisi', desc: 'Optional chaining (?.), nullish (??), Set/Map, sort/some/every, Event Delegation, canlı arama, Promise.all, CRUD LocalStorage, ES Modülleri ve bitirme projesi.', badgeClass: 'banner-js' }
        },
        sql: {
            1: { title: 'SQL Temelleri & SELECT', desc: 'Veritabanı yapısı, WHERE filtreleri ve sıralama.', badgeClass: 'banner-sql' },
            2: { title: 'DDL & DML Veri Yönetimi', desc: 'CREATE TABLE, INSERT, UPDATE, DELETE işlemleri.', badgeClass: 'banner-sql' },
            3: { title: 'JOIN & İleri Düzey SQL', desc: 'Tablo birleştirmeleri, GROUP BY ve Transaction yönetimi.', badgeClass: 'banner-sql' }
        },
        python: {
            1: { title: 'Python 3 Temelleri', desc: 'print, değişkenler, f-string, input, tip dönüşümü, operatörler ve koşullar.', badgeClass: 'banner-python' },
            2: { title: 'Metinler, Veri Yapıları & Döngüler', desc: 'String metotları, listeler, demetler, kümeler, sözlükler, for ve while döngüleri.', badgeClass: 'banner-python' },
            3: { title: 'Fonksiyonlar, Veri İşleme & Hata Yönetimi', desc: 'def/return, kapsam, list comprehension, lambda, sözlük listeleri, try/except ve dosya.', badgeClass: 'banner-python' },
            4: { title: 'OOP & Gerçek Proje Mimarisi', desc: 'Sınıflar, kalıtım, kapsülleme, polimorfizm, kompozisyon, veri doğrulama ve bitirme projesi.', badgeClass: 'banner-python' }
        },
        csharp: {
            1: { title: '.NET 9 & C# Temelleri', desc: 'Console.WriteLine, değer tipleri, const, bileşik atama, $"..." interpolasyon, aritmetik, tür dönüşümleri ve if/switch.', badgeClass: 'banner-csharp' },
            2: { title: 'Döngüler, Koleksiyonlar & Metotlar', desc: 'for/while/foreach, diziler, List<T>, Dictionary/HashSet, metotlar, ref/out, TryParse ve Nullable (?) güvenliği.', badgeClass: 'banner-csharp' },
            3: { title: 'Nesne Yönelimli Programlama (OOP)', desc: 'class/new, constructor, properties, kalıtım (: base), virtual/override, interface, abstract/sealed ve record.', badgeClass: 'banner-csharp' },
            4: { title: 'Hata Yönetimi, Lambda, LINQ & Asenkron .NET', desc: 'try/catch/finally, throw, Lambda (=>) & Func<T>, LINQ (Where/Select/OrderBy/Sum/FirstOrDefault/Any), using, async/await/Task<T> ve bitirme projesi.', badgeClass: 'banner-csharp' },
            5: { title: 'Gerçek Dünya .NET Proje Mimarisi', desc: 'Console.ReadLine, etkileşimli menü, enum, Generic Depo<T>, System.Text.Json, File I/O, namespace, Service/Repository ve final projesi.', badgeClass: 'banner-csharp' }
        },
        cpp: {
            1: { title: 'C++20 Temelleri, Girdi/Çıktı & Akış', desc: '#include, main(), std::cout/cin, veri tipleri, sizeof, const/constexpr, static_cast, koşullar ve döngüler.', badgeClass: 'banner-cpp' },
            2: { title: 'Fonksiyonlar, Referanslar, Pointerlar & Vector', desc: 'Fonksiyon prototipi, overloading, pass-by-ref (&), diziler, std::string, pointer (*, &), new/delete ve std::vector.', badgeClass: 'banner-cpp' },
            3: { title: 'Nesne Yönelimli Programlama (OOP) & RAII', desc: 'struct/class, kapsülleme, kurucu/yıkıcı (RAII), copy constructor, kalıtım, virtual/override, soyut arayüz ve static.', badgeClass: 'banner-cpp' },
            4: { title: 'Modern C++20: Templates, Smart Pointers & STL', desc: 'template<typename T>, Depo<T>, unique_ptr/shared_ptr, std::map/set, lambda, std::sort/count_if, try/catch ve enum class.', badgeClass: 'banner-cpp' },
            5: { title: 'Gerçek Dünya C++ Proje Mimarisi & Dosya I/O', desc: 'CLI menü döngüsü, ofstream/ifstream dosya kalıcılığı, CSV ayrıştırma, .h/.cpp/CMake, std::move, katmanlı mimari ve final projesi.', badgeClass: 'banner-cpp' }
        },
        sql: {
            1: { title: 'SQL & PostgreSQL Temelleri', desc: 'SELECT, AS, WHERE, AND/OR/NOT, ORDER BY, LIMIT/OFFSET, DISTINCT, BETWEEN, IN, LIKE ve NULL yönetimi.', badgeClass: 'banner-sql' },
            2: { title: 'Toplama, Gruplama & Fonksiyonlar', desc: 'Aritmetik ifadeler, metin/sayısal fonksiyonlar, CAST, CASE WHEN, COUNT/SUM/AVG/MIN/MAX, GROUP BY ve HAVING.', badgeClass: 'banner-sql' },
            3: { title: 'Tablo Tasarımı, Kısıtlar & CRUD (DDL/DML)', desc: 'CREATE TABLE, PRIMARY KEY, NOT NULL, UNIQUE, CHECK, FOREIGN KEY, INSERT, UPDATE, DELETE, ALTER, DROP ve RETURNING.', badgeClass: 'banner-sql' },
            4: { title: 'Çoklu Tablo JOIN & Alt Sorgular', desc: 'INNER, LEFT, RIGHT, FULL, SELF, CROSS JOIN, 3 tablolu birleştirme, skaler/IN/EXISTS alt sorguları ve UNION.', badgeClass: 'banner-sql' },
            5: { title: 'İleri SQL: CTE, Pencere Fonksiyonları & ACID', desc: 'WITH (CTE), ROW_NUMBER/RANK/DENSE_RANK/SUM/LAG OVER, VIEW, INDEX/EXPLAIN, BEGIN/COMMIT/ROLLBACK/SAVEPOINT ve final projesi.', badgeClass: 'banner-sql' }
        }
    };

    const activeIndex = courseData.findIndex(l => l.id === unlockedLevel);

    courseData.forEach((lesson, index) => {
        if(lesson.isHidden) return; // Gizli dersleri atla
        
        // Yeni bir bölüm/ünite başladığında Bölüm Banneri ekle
        const lessonUnit = lesson.unit || Math.ceil(lesson.id / 10) || 1;
        if(lessonUnit !== currentUnit) {
            currentUnit = lessonUnit;
            nodeIndexInLang = 0;
            const langUnits = unitConfigsByLang[langKey] || unitConfigsByLang['html'];
            const unitInfo = langUnits[currentUnit] || {
                title: `Bölüm ${currentUnit}`,
                desc: 'Dersleri tamamlayarak bir üst lige yüksel.',
                badgeClass: `banner-${langKey}`
            };
            
            const bannerHtml = `
                <div class="duo-unit-banner ${unitInfo.badgeClass}">
                    <div class="duo-unit-info">
                        <span class="duo-unit-badge">BÖLÜM ${currentUnit}</span>
                        <h2 class="duo-unit-title">${unitInfo.title}</h2>
                        <p class="duo-unit-desc">${unitInfo.desc}</p>
                    </div>
                    <div class="duo-unit-meta">
                        <i class="fa-solid fa-graduation-cap"></i> 10 Ders
                    </div>
                </div>
            `;
            container.insertAdjacentHTML('beforeend', bannerHtml);
        }

        const currentIndex = courseData.findIndex(l => l.id === lesson.id);
        const isCompleted = currentIndex < activeIndex;
        const isActive = currentIndex === activeIndex;
        const isLocked = currentIndex > activeIndex;

        // Modülün son dersi mi (Milestone / Kupa)
        const isMilestone = (lesson.id % 10 === 0);

        let stateClass = "";
        let iconHtml = "";
        let clickHandler = "";

        if (isCompleted) {
            stateClass = "completed";
            iconHtml = isMilestone ? '<i class="fa-solid fa-trophy"></i>' : '<i class="fa-solid fa-check"></i>';
            clickHandler = `onclick="startLesson(${lesson.id})"`;
        } else if (isActive) {
            stateClass = "active";
            iconHtml = isMilestone ? '<i class="fa-solid fa-trophy"></i>' : '<i class="fa-solid fa-play"></i>';
            clickHandler = `onclick="startLesson(${lesson.id})"`;
        } else if (isLocked) {
            stateClass = "locked";
            iconHtml = '<i class="fa-solid fa-lock"></i>';
            clickHandler = 'onclick="alert(\'Önce önceki dersi tamamlamalısın!\')"';
        }

        const milestoneClass = isMilestone ? "milestone" : "";
        const screenW = window.innerWidth;
        const offsetScale = screenW < 480 ? 0.28 : (screenW < 768 ? 0.48 : (screenW < 1100 ? 0.72 : 0.95));
        const offset = Math.round(xOffsets[nodeIndexInLang % xOffsets.length] * offsetScale);
        nodeIndexInLang++;

        // Aktif ders için yönlendirme konuşma balonu
        const speechBubbleHtml = isActive ? `
            <div class="duo-bubble">
                BAŞLA! <i class="fa-solid fa-rocket" style="color: #3b82f6;"></i>
            </div>
        ` : '';

        const nodeHTML = `
            <div class="duo-node-row" id="duo-row-${lesson.id}" style="transform: translateX(${offset}px);" data-lesson-id="${lesson.id}" data-completed="${isCompleted}" data-active="${isActive}">
                <div class="duo-btn-container">
                    ${speechBubbleHtml}
                    <button class="duo-node-btn ${stateClass} ${milestoneClass}" ${clickHandler} title="${lesson.title}">
                        ${iconHtml}
                    </button>
                </div>
                <div class="duo-node-label">
                    <h4>${lesson.title}</h4>
                    <p>${lesson.desc}</p>
                </div>
            </div>
        `;

        container.insertAdjacentHTML('beforeend', nodeHTML);
    });

    // Butonların konumları render edildikten sonra kavisli SVG yolunu çiz ve aktif derse otomatik kaydır
    setTimeout(() => {
        drawCurvedRoadmapPath();
        scrollToActiveLesson();
    }, 100);
}

// Haritada kullanıcının kaldığı / aktif ders düğümüne otomatik yumuşak kaydırma
function scrollToActiveLesson(targetId = null) {
    const mapPanel = document.getElementById("view-map");
    if (!mapPanel || mapPanel.classList.contains("hidden")) return;

    const lessonNum = targetId || currentLessonId || unlockedLevel || 1;
    const doScroll = () => {
        const targetRow = document.getElementById(`duo-row-${lessonNum}`) || 
                          document.querySelector(`.duo-node-row[data-lesson-id="${lessonNum}"]`) ||
                          document.querySelector(".duo-node-row[data-active='true']");
        if (targetRow) {
            targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };
    setTimeout(doScroll, 80);
    setTimeout(doScroll, 220);
}

function applyResponsiveIdeLayout(isLessonMode = false) {
    const lessonView = document.getElementById("view-lesson");
    const ideView = document.getElementById("view-ide");
    const dashboard = document.getElementById("dashboard");
    const mainContent = document.querySelector(".main-content");

    if (window.scrollTo) window.scrollTo(0, 0);
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
    if (dashboard) dashboard.scrollTop = 0;
    if (mainContent && (isLessonMode || (ideView && !ideView.classList.contains("hidden")))) {
        mainContent.scrollTop = 0;
    }
}

// İki nokta arasında yumuşak yılan gibi kıvrılan (S-Curve) SVG çizgisi çizen fonksiyon
function drawCurvedRoadmapPath() {
    const container = document.getElementById("roadmap-container");
    const svgEl = document.getElementById("duo-roadmap-svg");
    const basePath = document.getElementById("duo-base-path");
    const progressPath = document.getElementById("duo-progress-path");

    if(!container || !svgEl || !basePath) return;

    const buttons = container.querySelectorAll(".duo-node-btn");
    if(buttons.length < 2) return;

    const containerRect = container.getBoundingClientRect();
    
    // SVG boyutunu kapsayıcıya uyarla
    svgEl.setAttribute("width", containerRect.width);
    svgEl.setAttribute("height", container.scrollHeight);

    let allCoords = [];
    let completedCoords = [];
    let foundActive = false;

    buttons.forEach((btn) => {
        const row = btn.closest(".duo-node-row");
        const isCompleted = row.getAttribute("data-completed") === "true";
        const isActive = row.getAttribute("data-active") === "true";
        
        const btnRect = btn.getBoundingClientRect();
        // Container'a göre x ve y merkez koordinatları
        const cx = (btnRect.left + btnRect.right) / 2 - containerRect.left;
        const cy = (btnRect.top + btnRect.bottom) / 2 - containerRect.top + container.scrollTop;

        allCoords.push({ x: cx, y: cy });

        if (!foundActive) {
            completedCoords.push({ x: cx, y: cy });
            if (isActive) {
                foundActive = true;
            }
        }
    });

    // Bezier path oluşturma yardımcısı
    function generateSmoothPath(coords) {
        if(coords.length < 2) return "";
        let d = `M ${coords[0].x} ${coords[0].y}`;
        for(let i = 0; i < coords.length - 1; i++) {
            const p1 = coords[i];
            const p2 = coords[i+1];
            
            // Eğer iki düğüm arasında ünite başlığı varsa (aradaki Y mesafesi çok açıksa) düzgün bağla
            const midY = (p1.y + p2.y) / 2;
            d += ` C ${p1.x} ${midY}, ${p2.x} ${midY}, ${p2.x} ${p2.y}`;
        }
        return d;
    }

    basePath.setAttribute("d", generateSmoothPath(allCoords));
    if(progressPath) {
        progressPath.setAttribute("d", generateSmoothPath(completedCoords));
    }
}

// Pencere veya cihaz boyutu değiştiğinde yılan yolu ve IDE yerleşimini ekran genişliğine göre yeniden hesapla
let duoResizeTimer = null;
window.addEventListener("resize", () => {
    clearTimeout(duoResizeTimer);
    duoResizeTimer = setTimeout(() => {
        if (document.getElementById("view-map") && !document.getElementById("view-map").classList.contains("hidden")) {
            renderRoadmap();
        }
        if (document.getElementById("view-ide") && !document.getElementById("view-ide").classList.contains("hidden")) {
            applyResponsiveIdeLayout(true);
        }
    }, 100);
});

let hasRunCurrentCode = false;

function formatLessonProseHtml(rawText) {
    if (!rawText) return "";
    const allowedTags = [];
    const pushSafe = (html) => {
        allowedTags.push(html);
        return `__SAFE_TAG_${allowedTags.length - 1}__`;
    };
    const escapeInsideSafe = (inner) => String(inner)
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    let placeholderText = String(rawText)
        .replace(/<br\s*\/?>/gi, () => pushSafe("<br>"))
        .replace(/<code>([\s\S]*?)<\/code>/gi, (_, inner) =>
            pushSafe(`<code style="background:rgba(56,189,248,0.14); color:#38bdf8; padding:1px 5px; border-radius:4px; font-family:'Fira Code',monospace; font-size:0.92em;">${escapeInsideSafe(inner)}</code>`)
        )
        .replace(/<strong>([\s\S]*?)<\/strong>/gi, (_, inner) => pushSafe(`<strong>${escapeInsideSafe(inner)}</strong>`))
        .replace(/<em>([\s\S]*?)<\/em>/gi, (_, inner) => pushSafe(`<em>${escapeInsideSafe(inner)}</em>`));

    let escaped = escapeHtml(placeholderText).replace(
        /&lt;([^&]+)&gt;/g,
        '<span style="background:rgba(56,189,248,0.14); color:#38bdf8; padding:1px 5px; border-radius:4px; font-family:\'Fira Code\',monospace; font-size:0.92em;">&lt;$1&gt;</span>'
    );
    escaped = escaped.replace(/__SAFE_TAG_(\d+)__/g, (_, idx) => allowedTags[Number(idx)] || "");
    return escaped;
}

function startLesson(id) {
    window._inStartLesson = true;
    currentLessonId = id;
    try {
        localStorage.setItem("codplus_active_lesson_id", String(id));
    } catch (e) {}
    currentLessonAttempts = 0; // Her ders açılışında hata sayısını sıfırla
    hasRunCurrentCode = false; // Kod çalıştırma durumunu sıfırla

    // Önceki dersten kalan Yapay Zeka Satır Satır Analiz kutusunu temizle ve gizle
    const aiLinesBox = document.getElementById("lesson-output-ai-lines");
    if (aiLinesBox) {
        aiLinesBox.style.display = "none";
        aiLinesBox.innerHTML = "";
    }

    const langKey = getLanguageKey(selectedLang || (userProfile && userProfile.selectedLanguage) || 'html');
    if (typeof lessonHintAskCounts === "object" && lessonHintAskCounts) {
        lessonHintAskCounts[`${langKey}:${id}`] = 0;
    }
    if (typeof setCourseDataForLang === 'function') {
        courseData = setCourseDataForLang(langKey);
    }
    const lesson = courseData.find(l => l.id === id) || courseData[0];
    if (!lesson) {
        window._inStartLesson = false;
        return;
    }
    syncHeartRegeneration();
    const isMentorOpening = !!(userProfile && userProfile.role === 'danisman');
    if (userHearts <= 0 && !isMentorOpening) {
        window._inStartLesson = false;
        updateCodPlusStats();
        openHeartsModal("💔 Tüm canların tükendi! Derse devam etmek için 30 dakikalık yenilenmeyi bekleyebilir veya 3 hızlı pratik sorusunu çözerek hemen +1 ❤️ can kazanabilirsin.");
        return;
    }
    currentLessonId = lesson.id;
    
    const isMiniProject = !!(lesson.isMiniProject || (lesson.title && lesson.title.includes("MİNİ PROJE")) || (lesson.title && lesson.title.includes("BİTİRME PROJESİ")));

    const titleEl = document.getElementById("theory-title");
    if (titleEl) titleEl.innerText = lesson.title;

    const textEl = document.getElementById("theory-text");
    if (textEl) textEl.innerHTML = `<p style="margin:0;">${formatLessonProseHtml(lesson.theory)}</p>`;
    
    const previewEl = document.getElementById("theory-code-preview");
    if (isMiniProject) {
        // Mini projelerde cevap doğrudan ekranda yer almaz!
        if (previewEl) previewEl.style.display = "none";
    } else {
        if (previewEl) {
            previewEl.style.display = "block";
            previewEl.innerHTML = `<code>${escapeHtml(lesson.theoryCode || '')}</code>`;
        }
    }

    // Görev ve Beklenen Çıktı kartını doldur
    const taskBox = document.getElementById("lesson-task-box");
    const taskText = document.getElementById("lesson-task-text");
    const expPre = document.getElementById("lesson-expected-output");

    if (isMiniProject) {
        if (taskBox) {
            taskBox.style.display = "block";
            taskBox.style.borderColor = "#f59e0b";
            taskBox.style.background = "rgba(245, 158, 11, 0.08)";
        }
        if (taskText) {
            taskText.innerHTML = `
                <div style="font-size: 12px; line-height: 1.45; color: #f1f5f9; margin-bottom: 6px;">
                    ${formatLessonProseHtml(lesson.task || lesson.theory || "Bu mini projede öğrendiğiniz tüm yapıları kullanarak kodunuzu kendiniz yazmalısınız.")}
                </div>
                <div style="padding: 6px 9px; background: rgba(15, 23, 42, 0.85); border-left: 3px solid #f59e0b; border-radius: 4px; font-size: 11px; color: #fbbf24;">
                    <i class="fa-solid fa-triangle-exclamation"></i> <strong>Proje Kuralı:</strong> Bu aşama bir mini projedir; test sorusuyla geçilemez. Kodunuzu editörde yazıp <strong>'Çalıştır'</strong> ile doğruladıktan sonra <strong>'Dersi Tamamla'</strong> butonuna basmalısınız.
                </div>
            `;
        }
        if (expPre) expPre.innerText = lesson.expectedOutput || "Program mantığı doğru çalışıp beklenen sonucu üretmelidir.";
    } else {
        if (taskBox) {
            taskBox.style.display = "block";
            taskBox.style.borderColor = "rgba(56, 189, 248, 0.4)";
            taskBox.style.background = "rgba(30, 41, 59, 0.7)";
        }
        if (lesson.task) {
            if (taskText) taskText.innerHTML = formatLessonProseHtml(lesson.task);
            if (expPre) expPre.innerText = lesson.expectedOutput || "Program hatasız çalıştırılmalıdır.";
        } else {
            let defaultTask = `Editördeki kodu inceleyin. <strong>${escapeHtml(lesson.desc || lesson.title)}</strong> konusunu uygulamak için gerekli kodu yazıp <strong>Çalıştır</strong> butonuna basın.`;
            let defaultExp = (langKey === 'html' || langKey === 'css')
                ? "Web çıktısı önizleme ekranında gözlemlenmeli ve ders tamamlanmalıdır."
                : "Konsol çıktısı gözlemlenmeli ve ders tamamlanmalıdır.";
            if (taskText) taskText.innerHTML = defaultTask;
            if (expPre) expPre.innerText = defaultExp;
        }
    }

    // Mini Test Kutusu: Mini projelerde test sorusu GÖSTERİLMEZ!
    const quizBox = document.querySelector("#view-lesson .quiz-box") || document.querySelector(".quiz-box");
    if (isMiniProject) {
        if (quizBox) quizBox.style.display = "none";
    } else {
        if (quizBox) {
            quizBox.style.display = "block";
            const qQuestion = document.getElementById("quiz-question");
            if (qQuestion) qQuestion.innerText = (lesson.quiz && lesson.quiz.question) ? lesson.quiz.question : "Bu dersteki kuralı anladınız mı?";
            
            const optsContainer = document.getElementById("quiz-options-container");
            if (optsContainer) {
                optsContainer.innerHTML = "";
                if (lesson.quiz && lesson.quiz.options) {
                    lesson.quiz.options.forEach((opt, idx) => {
                        optsContainer.innerHTML += `
                            <label class="quiz-opt" style="display:flex; align-items:center; gap:8px; padding:6px 10px; margin-bottom:0; border-radius:8px; font-size:12px; cursor:pointer;">
                                <input type="radio" name="quiz_answer" value="${idx}" style="width:14px; height:14px; flex-shrink:0;">
                                <span style="font-size:12px; line-height:1.3;">${escapeHtml(opt)}</span>
                            </label>
                        `;
                    });
                }
            }
        }
    }
    
    // Ders Kod Editörünü doldur (yorum satırından sonra temiz boş satır bırak)
    let starterCode = lesson.initialCode || "";
    if (/-->\r?\n?$/.test(starterCode) && !/\n\s*\n$/.test(starterCode)) {
        starterCode = starterCode.replace(/\s*$/, "\n\n");
    }
    const lessonEditor = document.getElementById("lesson-code-editor");
    if (lessonEditor) {
        lessonEditor.value = starterCode;
    }
    if (typeof initMobileCodeBlocksForLesson === "function") {
        initMobileCodeBlocksForLesson(lesson, langKey);
    }
    const mainEditor = document.getElementById("code-editor");
    if (mainEditor) {
        mainEditor.value = starterCode;
    }

    // Ders adım rozeti ve dosya adı rozeti
    const stepBadge = document.getElementById("lesson-step-badge");
    if (stepBadge) {
        stepBadge.innerText = `Ders ${lesson.id} / ${courseData.length || 30}`;
    }

    const filenameText = document.getElementById("lesson-filename-text");
    const langFilenameMap = {
        'html': 'index.html',
        'css': 'style.css',
        'javascript': 'script.js',
        'python': 'main.py',
        'csharp': 'Program.cs',
        'sql': 'query.sql',
        'cpp': 'main.cpp'
    };
    if (filenameText) {
        filenameText.innerText = langFilenameMap[langKey] || `${langKey}.code`;
    }

    // Doğrudan Sonraki Derse Geçiş Butonu (Sadece kilidi açılmış derslere izin verir)
    const nextDirectBtn = document.getElementById("lesson-direct-next-btn");
    const nextLesson = courseData.find(l => l.id > lesson.id);
    if (nextDirectBtn) {
        if (nextLesson) {
            nextDirectBtn.style.display = "inline-flex";
            const isNextUnlocked = nextLesson.id <= unlockedLevel;
            if (isNextUnlocked) {
                nextDirectBtn.innerHTML = `Sonraki (${nextLesson.id}) <i class="fa-solid fa-arrow-right"></i>`;
                nextDirectBtn.style.background = "linear-gradient(135deg, #3b82f6, #1d4ed8)";
                nextDirectBtn.style.opacity = "1";
                nextDirectBtn.style.border = "none";
                nextDirectBtn.title = "Sonraki Derse Geç";
            } else {
                nextDirectBtn.innerHTML = `<i class="fa-solid fa-lock"></i> Sonraki (${nextLesson.id})`;
                nextDirectBtn.style.background = "rgba(51, 65, 85, 0.75)";
                nextDirectBtn.style.opacity = "0.65";
                nextDirectBtn.style.border = "1px solid rgba(148, 163, 184, 0.25)";
                nextDirectBtn.title = "Önce bu dersi tamamlayın";
            }
        } else {
            nextDirectBtn.style.display = "none";
        }
    }

    // İnteraktif Ders Ekranına geç (Başlangıçta otomatik çalıştırma yapılmaz; kullanıcı Çalıştır'a basınca çıktı üretilir)
    switchView('lesson');
    setupLessonEditorAutoListeners();
    resetLessonOutputPanel(langKey);
    window.lastRunCodeState = { lang: langKey, hasError: false, error: null, output: '' };
    window._inStartLesson = false;
}

const HTML_VOID_TAGS = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr'
]);

const HTML_STANDARD_TAGS = new Set([
    'html', 'head', 'body', 'title', 'meta', 'link', 'style', 'script', 'noscript', 'base',
    'header', 'nav', 'main', 'footer', 'section', 'article', 'aside', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'div', 'span', 'a', 'img', 'picture', 'source', 'figure', 'figcaption',
    'ul', 'ol', 'li', 'dl', 'dt', 'dd',
    'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'colgroup', 'col',
    'form', 'input', 'textarea', 'button', 'select', 'option', 'optgroup', 'label', 'fieldset', 'legend', 'datalist', 'output', 'progress', 'meter',
    'b', 'strong', 'i', 'em', 'u', 's', 'small', 'mark', 'del', 'ins', 'sub', 'sup', 'code', 'pre', 'blockquote', 'q', 'cite', 'abbr', 'time', 'address',
    'br', 'hr', 'wbr', 'iframe', 'video', 'audio', 'track', 'canvas', 'svg', 'path', 'circle', 'rect', 'line', 'polygon', 'g', 'defs',
    'details', 'summary', 'dialog', 'template', 'embed', 'object', 'param', 'area', 'map'
]);

function hasMissingAttrValue(attrStr) {
    if (!attrStr || !attrStr.trim()) return false;
    let q = null;
    for (let k = 0; k < attrStr.length; k++) {
        const ch = attrStr[k];
        if (q) {
            if (ch === '\\') { k++; continue; }
            if (ch === q) q = null;
            continue;
        }
        if (ch === '"' || ch === "'") { q = ch; continue; }
        if (ch === '=') {
            let m = k + 1;
            while (m < attrStr.length && /\s/.test(attrStr[m])) m++;
            if (m >= attrStr.length || attrStr[m] === '/') return true;
            if (m > k + 1 && /^[a-zA-Z][\w-]*\s*=/.test(attrStr.slice(m))) return true;
        }
    }
    return false;
}

function validateEmbeddedCssBlock(rawCss) {
    const cleaned = String(rawCss || '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
    if (!cleaned) return null;

    const stack = [];
    let quote = null;
    let parenDepth = 0;
    let tokenStart = 0;
    let hasRuleBlock = false;
    let topLevelJunk = '';

    for (let k = 0; k < cleaned.length; k++) {
        const ch = cleaned[k];
        if (quote) {
            if (ch === '\\') { k++; continue; }
            if (ch === quote) quote = null;
            continue;
        }
        if (ch === '"' || ch === "'") { quote = ch; continue; }
        if (ch === '(') { parenDepth++; continue; }
        if (ch === ')') { parenDepth = Math.max(0, parenDepth - 1); continue; }

        if (ch === '{') {
            hasRuleBlock = true;
            const header = cleaned.slice(tokenStart, k).trim();
            if (!header) {
                return "Stil bloğunda seçici adı eksik ('{ ... }' öncesi seçici yazılmalıdır).";
            }
            if (stack.length > 0) stack[stack.length - 1].hasChild = true;
            stack.push({ header, bodyStart: k + 1, hasChild: false });
            tokenStart = k + 1;
        } else if (ch === '}') {
            if (stack.length === 0) {
                return "Stil bloğunda eşleşmeyen kapanış süslü parantezi '}' tespit edildi.";
            }
            const top = stack.pop();
            if (!top.hasChild) {
                const body = cleaned.slice(top.bodyStart, k).trim();
                const decls = [];
                let dStart = 0;
                let dq = null;
                let dp = 0;
                for (let x = 0; x < body.length; x++) {
                    const c = body[x];
                    if (dq) { if (c === '\\') { x++; continue; } if (c === dq) dq = null; continue; }
                    if (c === '"' || c === "'") { dq = c; continue; }
                    if (c === '(') dp++;
                    else if (c === ')') dp = Math.max(0, dp - 1);
                    else if (c === ';' && dp === 0) {
                        decls.push(body.slice(dStart, x).trim());
                        dStart = x + 1;
                    }
                }
                const tail = body.slice(dStart).trim();
                if (tail) decls.push(tail);
                for (const d of decls) {
                    if (!d) continue;
                    const colonIdx = d.indexOf(':');
                    if (colonIdx === -1) {
                        return "Stil kuralında özellik ve değer arasında iki nokta (:) eksik.";
                    }
                    const prop = d.slice(0, colonIdx).trim();
                    const val = d.slice(colonIdx + 1).trim();
                    if (!prop || !val) {
                        return "Stil kuralında özellik adı veya değeri eksik görünüyor.";
                    }
                }
            }
            tokenStart = k + 1;
        } else if (stack.length === 0 && ch === ';') {
            const stmt = cleaned.slice(tokenStart, k).trim();
            if (stmt && !stmt.startsWith('@')) {
                topLevelJunk += stmt;
            }
            tokenStart = k + 1;
        }
    }

    if (quote) return "Stil bloğunda kapatılmamış tırnak işareti var.";
    if (stack.length > 0) return "Stil bloğunda açılan '{' süslü parantezi kapatılmamış.";

    const trailing = (topLevelJunk + cleaned.slice(tokenStart)).trim();
    if (!hasRuleBlock || trailing) {
        return "Stil kuralları geçerli bir seçici ve süslü parantez '{ ... }' bloğu içinde yazılmalıdır.";
    }
    return null;
}

// Otomatik eklenen '<!-- GÖREV: ... -->' bilgi satırının sonundaki '>' yanlışlıkla silinse bile
// öğrencinin yazdığı geçerli HTML kodunu yutmasını engeller.
function sanitizeAutoTaskHtmlComment(rawCode) {
    return String(rawCode || '')
        .replace(/^[ \t]*<!--\s*GÖREV:[^\r\n]*?-->[ \t]*(?:\r?\n)?/gim, '')
        .replace(/^[ \t]*<!--\s*GÖREV:[^\r\n]*?--(?=\s*(?:<|$|\r?\n))[ \t]*(?:\r?\n)?/gim, '')
        .replace(/^[ \t]*<!--\s*GÖREV:[^\r\n]*(?:\r?\n)?/gim, '');
}

function validateStrictHtmlOutput(rawCode) {
    const withoutTaskBanner = sanitizeAutoTaskHtmlComment(rawCode);
    const cleaned = withoutTaskBanner
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<!DOCTYPE\b[^>]*>/gi, '');

    if (cleaned.includes('<!--')) {
        return {
            valid: false,
            empty: false,
            error: "Kapanmamış bir HTML yorum satırı var. Yorum bloğunun düzgün sonlandırıldığından emin olun."
        };
    }

    if (!cleaned.trim()) {
        return { valid: false, empty: true, error: null };
    }

    const stack = [];
    let hasAnyTag = false;
    let i = 0;
    const len = cleaned.length;

    while (i < len) {
        const lt = cleaned.indexOf('<', i);
        const textSegment = lt === -1 ? cleaned.slice(i) : cleaned.slice(i, lt);
        if (textSegment.trim().length > 0 && stack.length === 0) {
            const snippet = textSegment.trim().slice(0, 36);
            return {
                valid: false,
                empty: false,
                error: `Etiket dışında düz metin tespit edildi ("${snippet}"). Web çıktısı alabilmek için metni uygun HTML yapısının içine yerleştirin.`
            };
        }

        if (lt === -1) break;

        // Kapanmamış '<' karakteri, etiket içi '<' veya özellik tırnaklarını atlayarak '>' ara
        let j = lt + 1;
        let quote = null;
        let gt = -1;
        let nestedLtInTag = false;
        while (j < len) {
            const ch = cleaned[j];
            if (quote) {
                if (ch === quote) quote = null;
            } else {
                if (ch === '"' || ch === "'") quote = ch;
                else if (ch === '<') { nestedLtInTag = true; break; }
                else if (ch === '>') { gt = j; break; }
            }
            j++;
        }

        if (nestedLtInTag) {
            return {
                valid: false,
                empty: false,
                error: "Önceki HTML etiketi '>' ile kapatılmadan yeni bir etiket açılmış. Etiket sınırlarını kontrol edin."
            };
        }

        if (gt === -1) {
            const snippet = cleaned.slice(lt, lt + 30).trim();
            return {
                valid: false,
                empty: false,
                error: `Tamamlanmamış bir etiket sözdizimi tespit edildi ("${snippet}"). Etiketin yazımını kontrol edin.`
            };
        }

        const inner = cleaned.slice(lt + 1, gt).trim();
        const tagMatch = inner.match(/^(\/)?\s*([a-zA-Z][a-zA-Z0-9-]*)\b([\s\S]*)$/);
        if (!tagMatch) {
            const snippet = cleaned.slice(lt, gt + 1).trim();
            return {
                valid: false,
                empty: false,
                error: `Geçersiz bir HTML etiketi sözdizimi bulundu ("${snippet}"). Etiket adını ve yazım biçimini gözden geçirin.`
            };
        }

        hasAnyTag = true;
        const isClosing = !!tagMatch[1];
        const tagName = tagMatch[2].toLowerCase();
        const attrTail = tagMatch[3] || '';
        const isSelfClosing = inner.endsWith('/') || HTML_VOID_TAGS.has(tagName);

        if (!HTML_STANDARD_TAGS.has(tagName) && !tagName.includes('-')) {
            return {
                valid: false,
                empty: false,
                error: `Tanınmayan veya hatalı yazılmış bir HTML etiketi tespit edildi ("<${tagName}>"). Etiket adını kontrol edin.`
            };
        }

        if (!isClosing && hasMissingAttrValue(attrTail)) {
            return {
                valid: false,
                empty: false,
                error: "Etiket içindeki bir özelliğin (nitelik) değeri eksik görünüyor. Eşittir ve tırnak kullanımını kontrol edin."
            };
        }

        if (isClosing) {
            if (stack.length === 0) {
                return {
                    valid: false,
                    empty: false,
                    error: "Açılışı olmayan fazladan bir kapanış etiketi tespit edildi. Etiket eşleşmelerini kontrol edin."
                };
            }
            const top = stack[stack.length - 1];
            if (top !== tagName) {
                return {
                    valid: false,
                    empty: false,
                    error: "Açılan ve kapatılan HTML etiketleri birbiriyle uyuşmuyor. Etiket çiftlerini kontrol edin."
                };
            }
            stack.pop();
            i = gt + 1;
            continue;
        }

        if (tagName === 'style' || tagName === 'script') {
            if (isSelfClosing) {
                i = gt + 1;
                continue;
            }
            const closeRe = new RegExp(`<\\/\\s*${tagName}\\s*>`, 'i');
            const rest = cleaned.slice(gt + 1);
            const closeMatch = closeRe.exec(rest);
            if (!closeMatch) {
                return {
                    valid: false,
                    empty: false,
                    error: "Açtığınız stil veya betik bloğu kapatılmamış. Bloğun kapanışını kontrol edin."
                };
            }
            const blockBody = rest.slice(0, closeMatch.index);
            if (tagName === 'style') {
                const cssErr = validateEmbeddedCssBlock(blockBody);
                if (cssErr) {
                    return { valid: false, empty: false, error: cssErr };
                }
            } else if (tagName === 'script' && !/\bsrc\s*=/i.test(attrTail)) {
                const trimmedJs = blockBody.trim();
                if (trimmedJs) {
                    try {
                        new Function(trimmedJs);
                    } catch (jsSyntaxErr) {
                        return {
                            valid: false,
                            empty: false,
                            error: `Betik bloğunda JavaScript sözdizimi hatası var: ${jsSyntaxErr.message}`
                        };
                    }
                }
            }
            i = gt + 1 + closeMatch.index + closeMatch[0].length;
            continue;
        }

        if (!isSelfClosing) {
            stack.push(tagName);
        }
        i = gt + 1;
    }

    if (!hasAnyTag) {
        return {
            valid: false,
            empty: false,
            error: "Geçerli bir HTML etiketi bulunamadı. Ekran çıktısı alabilmek için içeriği uygun HTML etiketleri içine yazmalısınız."
        };
    }

    if (stack.length > 0) {
        return {
            valid: false,
            empty: false,
            error: "Açtığınız bir HTML etiketi kapatılmamış. Etiketin kapanışını kontrol edip tekrar deneyin."
        };
    }

    return { valid: true, empty: false, error: null };
}

function renderHtmlOutputPlaceholder(frameDoc) {
    if (!frameDoc) return;
    frameDoc.open();
    frameDoc.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body { font-family: system-ui, -apple-system, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #0b1426; color: #94a3b8; }
                .hint-box { text-align: center; border: 1.5px dashed rgba(56, 189, 248, 0.35); background: rgba(13, 26, 51, 0.72); border-radius: 14px; padding: 24px; max-width: 82%; }
                .hint-icon { font-size: 26px; margin-bottom: 8px; color: #38bdf8; }
                .hint-text { font-size: 13px; font-weight: 500; line-height: 1.55; color: #cbd5e1; }
                .hint-text strong { color: #f8fafc; }
            </style>
        </head>
        <body>
            <div class="hint-box">
                <div class="hint-icon">&lt;/&gt;</div>
                <div class="hint-text">Web çıktısı burada görüntülenecektir.<br>Kodunuzu yazdıktan sonra <strong>Çalıştır</strong> butonuna basın.</div>
            </div>
        </body>
        </html>
    `);
    frameDoc.close();
}

function renderHtmlOutputError(frameDoc, errorMessage) {
    if (!frameDoc) return;
    frameDoc.open();
    frameDoc.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body { font-family: system-ui, -apple-system, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; padding: 18px; box-sizing: border-box; background: #0b1426; color: #f1f5f9; }
                .err-card { width: 100%; max-width: 440px; background: linear-gradient(165deg, #0d1a33, #081224); border: 1.5px solid rgba(56, 189, 248, 0.5); border-radius: 14px; padding: 18px; box-shadow: 0 14px 36px rgba(2, 6, 23, 0.65); }
                .err-title { font-size: 14.5px; font-weight: 700; color: #eb7a7a; margin: 0 0 10px 0; }
                .err-detail { font-size: 13px; line-height: 1.55; color: #f09a9a; background: rgba(235, 122, 122, 0.08); border: 1px solid rgba(217, 107, 107, 0.24); border-left: 3px solid #d96b6b; border-radius: 9px; padding: 10px 12px; margin-bottom: 10px; }
                .err-note { font-size: 12px; line-height: 1.5; color: #e2e8f0; margin: 0; }
            </style>
        </head>
        <body>
            <div class="err-card">
                <h4 class="err-title">HTML Çıktısı Üretilemedi</h4>
                <div class="err-detail">${escapeHtml(errorMessage || 'Geçersiz HTML sözdizimi.')}</div>
                <p class="err-note">Etiketsiz düz metin veya kapatılmamış etiketlerle web çıktısı oluşturulmaz. Düzelttikten sonra tekrar <strong>Çalıştır</strong> butonuna basın.</p>
            </div>
        </body>
        </html>
    `);
    frameDoc.close();
}

function buildHtmlPreviewDocument(renderableHtml, sourceKey) {
    const safeSource = sourceKey === 'sandbox' ? 'sandbox' : 'lesson';
    let workingHtml = String(renderableHtml || '');

    // 1. Sekme başlığı (<title>) bilgisini yakala
    const titleMatch = workingHtml.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const extractedTitle = titleMatch ? titleMatch[1].trim() : '';

    // 2. Harici dosya bağlantılarını (<link href>, <script src>) yakala ve 404 ağ isteği oluşmadan rozet olarak göster
    const linkedAssets = [];
    workingHtml = workingHtml.replace(/<link\b[^>]*\bhref\s*=\s*['"]([^'"]+)['"][^>]*>/gi, (full, hrefVal) => {
        if (/\brel\s*=\s*['"]?stylesheet/i.test(full)) {
            linkedAssets.push(`CSS: ${hrefVal}`);
            return '';
        }
        return full;
    });
    workingHtml = workingHtml.replace(/<script\b[^>]*\bsrc\s*=\s*['"]([^'"]+)['"][^>]*>[\s\S]*?<\/script>/gi, (_, srcVal) => {
        linkedAssets.push(`JS: ${srcVal}`);
        return '';
    });

    // 3. Tam HTML5 belgesi yazıldıysa (<html / head / body>) iç içe html oluşmasını önleyerek ayrıştır
    let userHeadExtra = '';
    let userBodyHtml = workingHtml;
    const isFullDoc = /<html\b/i.test(workingHtml) || /<body\b/i.test(workingHtml);
    if (isFullDoc) {
        const headMatch = workingHtml.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
        if (headMatch) {
            userHeadExtra = headMatch[1]
                .replace(/<meta\b[^>]*>/gi, '')
                .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '')
                .trim();
        }
        const bodyMatch = workingHtml.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
        if (bodyMatch) {
            userBodyHtml = bodyMatch[1];
        } else {
            userBodyHtml = workingHtml
                .replace(/<!DOCTYPE\b[^>]*>/gi, '')
                .replace(/<\/?html\b[^>]*>/gi, '')
                .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, '')
                .replace(/<\/?body\b[^>]*>/gi, '');
        }
    }

    const metaBannerParts = [];
    if (extractedTitle) {
        metaBannerParts.push(`<div class="codplus-tab-preview"><span>🌐 Sekme Başlığı:</span> <strong>${escapeHtml(extractedTitle)}</strong></div>`);
    }
    if (linkedAssets.length > 0) {
        metaBannerParts.push(`<div class="codplus-asset-preview"><span>🔗 Bağlı Harici Kaynaklar:</span> ${linkedAssets.map(a => `<code>${escapeHtml(a)}</code>`).join(' ')}</div>`);
    }
    const metaBannerHtml = metaBannerParts.length
        ? `<div id="codplus-doc-meta-bar">${metaBannerParts.join('')}</div>`
        : '';

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body { font-family: system-ui, -apple-system, sans-serif; padding: 12px; color: #1e293b; background: #ffffff; margin: 0; }
                #codplus-doc-meta-bar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; padding: 7px 10px; border-radius: 8px; background: #f1f5f9; border: 1px solid #cbd5e1; font-size: 11.5px; color: #334155; }
                .codplus-tab-preview, .codplus-asset-preview { display: inline-flex; align-items: center; gap: 5px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 3px 8px; }
                .codplus-asset-preview code { background: #e0f2fe; color: #0369a1; padding: 1px 5px; border-radius: 4px; font-size: 11px; }
                #codplus-iframe-console { display: none; margin-top: 16px; border-radius: 10px; background: #0f172a; border: 1px solid rgba(56,189,248,0.28); padding: 10px 12px; font-family: 'Fira Code', ui-monospace, monospace; font-size: 12px; color: #e2e8f0; }
                #codplus-iframe-console-title { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; color: #38bdf8; margin-bottom: 6px; font-weight: 700; }
                .codplus-con-row { padding: 3px 0; border-bottom: 1px solid rgba(148,163,184,0.12); white-space: pre-wrap; word-break: break-word; }
                .codplus-con-row:last-child { border-bottom: none; }
                .codplus-con-err { color: #fb7185; font-weight: 600; }
                .codplus-con-warn { color: #fbbf24; }
            </style>
            ${userHeadExtra}
            <script>
                (function () {
                    var logs = [];
                    var appendRow = function (kind, msg) {
                        var box = document.getElementById('codplus-iframe-console');
                        var list = document.getElementById('codplus-iframe-console-rows');
                        if (!box || !list) { logs.push({ kind: kind, msg: msg }); return; }
                        box.style.display = 'block';
                        var row = document.createElement('div');
                        row.className = 'codplus-con-row' + (kind === 'err' ? ' codplus-con-err' : (kind === 'warn' ? ' codplus-con-warn' : ''));
                        row.textContent = msg;
                        list.appendChild(row);
                    };
                    var fmt = function (a) {
                        if (a === null) return 'null';
                        if (a === undefined) return 'undefined';
                        if (typeof a === 'object') { try { return JSON.stringify(a); } catch (e) { return String(a); } }
                        return String(a);
                    };
                    var origLog = console.log, origWarn = console.warn, origErr = console.error;
                    console.log = function () {
                        var msg = Array.prototype.slice.call(arguments).map(fmt).join(' ');
                        appendRow('log', '> ' + msg);
                        if (origLog) origLog.apply(console, arguments);
                    };
                    console.warn = function () {
                        var msg = Array.prototype.slice.call(arguments).map(fmt).join(' ');
                        appendRow('warn', '⚠ ' + msg);
                        if (origWarn) origWarn.apply(console, arguments);
                    };
                    console.error = function () {
                        var msg = Array.prototype.slice.call(arguments).map(fmt).join(' ');
                        appendRow('err', '✖ ' + msg);
                        if (origErr) origErr.apply(console, arguments);
                    };
                    window.alert = function (msg) { appendRow('log', '🔔 [Uyarı] ' + fmt(msg)); };
                    window.onerror = function (msg) {
                        var text = String(msg || 'JavaScript çalışma hatası');
                        appendRow('err', '✖ ' + text);
                        try { window.parent.postMessage({ type: 'codplus_iframe_runtime_error', source: '${safeSource}', message: text }, '*'); } catch (e) {}
                        return true;
                    };
                    window.addEventListener('unhandledrejection', function (ev) {
                        var text = 'Unhandled Promise: ' + (ev && ev.reason ? (ev.reason.message || String(ev.reason)) : 'Hata');
                        appendRow('err', '✖ ' + text);
                        try { window.parent.postMessage({ type: 'codplus_iframe_runtime_error', source: '${safeSource}', message: text }, '*'); } catch (e) {}
                    });
                    document.addEventListener('DOMContentLoaded', function () {
                        if (logs.length) {
                            var pending = logs.slice();
                            logs.length = 0;
                            pending.forEach(function (it) { appendRow(it.kind, it.msg); });
                        }
                    });
                })();
            <\/script>
        </head>
        <body>
            ${metaBannerHtml}
            ${userBodyHtml}
            <div id="codplus-iframe-console">
                <div id="codplus-iframe-console-title">Tarayıcı Konsol Çıktısı</div>
                <div id="codplus-iframe-console-rows"></div>
            </div>
        </body>
        </html>
    `;
}

function getJsVisualPreviewStage(lessonId) {
    const id = Number(lessonId);
    const stages = {
        21: {
            title: 'DOM Seçim Sahnesi',
            html: `<h2 id="ana-baslik">COD+ DOM Başlığı</h2><button class="kaydet-btn" type="button">Kaydet</button>`
        },
        22: {
            title: 'İçerik Güncelleme Sahnesi',
            html: `<div class="durum">Bekleniyor...</div>`
        },
        23: {
            title: 'Dinamik Stil & Sınıf Sahnesi',
            html: `<div id="kart" class="demo-kart"><strong>Örnek Kart</strong><p>Stil ve sınıf değişimini burada gözlemle</p></div>`
        },
        24: {
            title: 'Dataset Veri Taşıma Sahnesi',
            html: `<button class="islem-btn" type="button" data-id="1" data-action="kaydet">Veri Taşıyan Buton (data-id="1")</button>`
        },
        25: {
            title: 'Olay (Click) Sahnesi',
            html: `<button id="gonder-btn" type="button">Tıkla & Test Et</button>`
        },
        26: {
            title: 'Form & Submit Sahnesi',
            html: `<form id="kayit-form" class="todo-bar"><input id="form-ad" type="text" value="Ada" placeholder="Adınız"><button type="submit">Formu Gönder</button></form>`
        },
        27: {
            title: 'Dinamik DOM Listesi Sahnesi',
            html: `<h4 style="margin:0 0 8px 0; color:#e2e8f0;">Görev Listesi</h4><ul id="gorev-listesi"><li>Mevcut Görev</li></ul>`
        },
        30: {
            title: 'İnteraktif Görev Listesi (Mini Proje)',
            html: `<div class="todo-bar"><input id="gorev-input" type="text" value="Yeni Görev" placeholder="Yeni görev yaz..."><button id="ekle-btn" type="button">Görev Ekle</button></div><ul id="gorev-listesi"></ul>`
        },
        39: {
            title: 'State + Render Mimari Sahnesi',
            html: `<h4 style="margin:0 0 8px 0; color:#e2e8f0;">Render Çıktı Alanı</h4><ul id="liste"></ul>`
        },
        40: {
            title: 'Tam Özellikli Web Uygulaması (Bitirme)',
            html: `<div id="app-alani"><h4 style="margin:0 0 8px 0; color:#e2e8f0;">Uygulama Veri Alanı</h4><ul id="gorev-listesi"></ul></div>`
        },
        45: {
            title: 'Event Delegation (Olay Yetkilendirme) Sahnesi',
            html: `<ul id="kart-listesi"><li><span>Görev 1</span> <button class="sil-btn" data-id="1" type="button">Sil</button></li><li><span>Görev 2</span> <button class="sil-btn" data-id="2" type="button">Sil</button></li></ul>`
        },
        46: {
            title: 'Canlı Arama & Filtreleme Sahnesi',
            html: `<div class="todo-bar"><input id="arama-input" type="text" value="js" placeholder="Kurs ara..."></div><ul id="sonuc-listesi"></ul>`
        },
        50: {
            title: 'Tam Özellikli Kalıcı Görev & Arama Uygulaması (Final)',
            html: `<div class="todo-bar"><input id="yeni-gorev" type="text" value="API Bağla" placeholder="Yeni görev..."><button id="ekle-btn" type="button">Ekle</button></div><div class="todo-bar"><input id="filtre-input" type="text" value="" placeholder="Görevlerde ara..."></div><ul id="gorev-listesi"></ul>`
        }
    };
    return stages[id] || null;
}

function buildJsVisualSandboxDocument(userJsCode, stageConfig) {
    const rawJs = String(userJsCode || '');
    const safeUserJs = rawJs.replace(/<\/script/gi, '<\\/script');
    const isEmptyPreview = !rawJs.trim();
    const initialConsoleHint = isEmptyPreview
        ? `<div class="codplus-con-row" style="color:#94a3b8; font-style:italic;">Kodunuzu yazıp 'Çalıştır' butonuna basın; yukarıdaki canlı arayüz ve konsol anında güncellenecektir.</div>`
        : '';

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                * { box-sizing: border-box; }
                body { font-family: system-ui, -apple-system, sans-serif; padding: 12px; margin: 0; background: #0b1426; color: #f8fafc; }
                #codplus-js-stage-card { background: #132038; border: 1px solid rgba(56,189,248,0.28); border-radius: 12px; padding: 14px; margin-bottom: 12px; }
                #codplus-js-stage-header { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; color: #38bdf8; font-weight: 700; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
                #codplus-js-stage-header span { color: #94a3b8; font-weight: 500; text-transform: none; letter-spacing: 0; }
                #codplus-js-stage h2 { margin: 0 0 10px 0; font-size: 18px; color: #f8fafc; }
                #codplus-js-stage button { background: linear-gradient(135deg, #0284c7, #2563eb); color: #fff; border: none; padding: 8px 14px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 13px; }
                #codplus-js-stage button:hover { filter: brightness(1.1); }
                #codplus-js-stage input { background: #0f172a; border: 1px solid rgba(148,163,184,0.35); color: #f8fafc; padding: 8px 10px; border-radius: 8px; font-size: 13px; flex: 1; min-width: 120px; }
                #codplus-js-stage .todo-bar { display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
                #codplus-js-stage ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; }
                #codplus-js-stage li { background: rgba(15,23,42,0.75); border: 1px solid rgba(56,189,248,0.2); padding: 8px 10px; border-radius: 8px; font-size: 13px; color: #e2e8f0; }
                #codplus-js-stage .durum { background: rgba(15,23,42,0.75); border: 1px solid rgba(148,163,184,0.28); padding: 10px 12px; border-radius: 8px; font-size: 13.5px; }
                #codplus-js-stage .demo-kart { background: #0f172a; border: 2px solid rgba(148,163,184,0.3); padding: 14px; border-radius: 10px; transition: all 0.25s ease; }
                #codplus-js-stage .demo-kart.aktif { border-color: #38bdf8; box-shadow: 0 0 18px rgba(56,189,248,0.45); background: rgba(14,165,233,0.12); }
                #codplus-js-stage .codplus-auto-el { margin-top: 8px; padding: 8px 10px; background: rgba(15,23,42,0.65); border: 1px dashed rgba(56,189,248,0.3); border-radius: 8px; font-size: 13px; }
                #codplus-iframe-console { display: block; border-radius: 10px; background: #090d16; border: 1px solid rgba(74,222,128,0.25); padding: 10px 12px; font-family: 'Fira Code', ui-monospace, monospace; font-size: 12px; color: #e2e8f0; }
                #codplus-iframe-console-title { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; color: #4ade80; margin-bottom: 6px; font-weight: 700; }
                .codplus-con-row { padding: 3px 0; border-bottom: 1px solid rgba(148,163,184,0.12); white-space: pre-wrap; word-break: break-word; }
                .codplus-con-row:last-child { border-bottom: none; }
                .codplus-con-err { color: #fb7185; font-weight: 600; }
                .codplus-con-warn { color: #fbbf24; }
            </style>
        </head>
        <body>
            <div id="codplus-js-stage-card">
                <div id="codplus-js-stage-header">
                    <div>⚡ ${escapeHtml(stageConfig.title)}</div>
                    <span>Etkileşimli Canlı Önizleme</span>
                </div>
                <div id="codplus-js-stage">${stageConfig.html}</div>
            </div>
            <div id="codplus-iframe-console">
                <div id="codplus-iframe-console-title">Canlı Konsol Çıktısı</div>
                <div id="codplus-iframe-console-rows">${initialConsoleHint}</div>
            </div>
            <script>
                (function () {
                    var list = document.getElementById('codplus-iframe-console-rows');
                    var stage = document.getElementById('codplus-js-stage');
                    var appendRow = function (kind, msg) {
                        if (!list) return;
                        var row = document.createElement('div');
                        row.className = 'codplus-con-row' + (kind === 'err' ? ' codplus-con-err' : (kind === 'warn' ? ' codplus-con-warn' : ''));
                        row.textContent = msg;
                        list.appendChild(row);
                    };
                    var fmt = function (a) {
                        if (a === null) return 'null';
                        if (a === undefined) return 'undefined';
                        if (typeof a === 'object') { try { return JSON.stringify(a); } catch (e) { return String(a); } }
                        return String(a);
                    };
                    console.log = function () { appendRow('log', '> ' + Array.prototype.slice.call(arguments).map(fmt).join(' ')); };
                    console.warn = function () { appendRow('warn', '⚠ ' + Array.prototype.slice.call(arguments).map(fmt).join(' ')); };
                    console.error = function () { appendRow('err', '✖ ' + Array.prototype.slice.call(arguments).map(fmt).join(' ')); };

                    var memStore = {};
                    window.__codStorage = {
                        setItem: function (k, v) { memStore[k] = String(v); appendRow('log', "[LocalStorage] '" + k + "' = '" + v + "' kaydedildi."); },
                        getItem: function (k) { return Object.prototype.hasOwnProperty.call(memStore, k) ? memStore[k] : null; },
                        removeItem: function (k) { delete memStore[k]; appendRow('log', "[LocalStorage] '" + k + "' silindi."); },
                        clear: function () { memStore = {}; }
                    };
                    window.__codFetch = function (url, opts) {
                        var method = (opts && opts.method) ? String(opts.method).toUpperCase() : 'GET';
                        appendRow('log', '[Fetch] ' + method + ' ' + url + ' -> 200 OK');
                        var payload = { id: 1, ad: 'COD+ Öğrenci', puan: 95, durum: 'Aktif', metod: method };
                        return Promise.resolve({
                            ok: true,
                            status: 200,
                            json: function () { return Promise.resolve(payload); },
                            text: function () { return Promise.resolve(JSON.stringify(payload)); }
                        });
                    };
                    window.__codAlert = function (msg) { appendRow('log', '🔔 [Uyarı] ' + fmt(msg)); };

                    var origGetById = document.getElementById.bind(document);
                    var origQuerySel = document.querySelector.bind(document);
                    var ensureAutoEl = function (idVal, clsVal) {
                        var el = document.createElement('div');
                        el.className = 'codplus-auto-el' + (clsVal ? (' ' + clsVal) : '');
                        if (idVal) el.id = idVal;
                        el.textContent = idVal ? ('#' + idVal) : ('.' + clsVal);
                        if (stage) stage.appendChild(el);
                        return el;
                    };
                    document.getElementById = function (id) {
                        var found = origGetById(id);
                        if (found) return found;
                        if (String(id || '').startsWith('codplus-')) return null;
                        return ensureAutoEl(id, '');
                    };
                    document.querySelector = function (sel) {
                        var found = origQuerySel(sel);
                        if (found) return found;
                        var clean = String(sel || '').trim();
                        if (clean.startsWith('#')) return ensureAutoEl(clean.slice(1), '');
                        if (clean.startsWith('.')) return ensureAutoEl('', clean.slice(1));
                        return ensureAutoEl('', '');
                    };

                    window.onerror = function (msg) {
                        var text = String(msg || 'JavaScript çalışma hatası');
                        appendRow('err', '✖ ' + text);
                        try { window.parent.postMessage({ type: 'codplus_iframe_runtime_error', source: 'lesson', message: text }, '*'); } catch (e) {}
                        return true;
                    };
                    window.addEventListener('unhandledrejection', function (ev) {
                        var text = 'Unhandled Promise: ' + (ev && ev.reason ? (ev.reason.message || String(ev.reason)) : 'Hata');
                        appendRow('err', '✖ ' + text);
                        try { window.parent.postMessage({ type: 'codplus_iframe_runtime_error', source: 'lesson', message: text }, '*'); } catch (e) {}
                    });
                })();
            <\/script>
            ${isEmptyPreview ? '' : `<script>
                (function (localStorage, fetch, alert) {
                    ${safeUserJs}
                })(window.__codStorage, window.__codFetch, window.__codAlert);
            <\/script>`}
        </body>
        </html>
    `;
}

function resetLessonOutputPanel(langKey) {
    wakeIdeOutput('lesson', false);
    const aiLinesBox = document.getElementById("lesson-output-ai-lines");
    if (aiLinesBox) aiLinesBox.style.display = "none";

    const outputFrame = document.getElementById("lesson-output-frame");
    const outputConsole = document.getElementById("lesson-output-console");
    const outputBadge = document.getElementById("lesson-output-badge");
    const outputTitle = document.getElementById("lesson-output-title");

    if (langKey === 'html' || langKey === 'css') {
        if (outputFrame) {
            outputFrame.style.display = "block";
            const frameDoc = outputFrame.contentDocument || (outputFrame.contentWindow && outputFrame.contentWindow.document);
            if (frameDoc) renderHtmlOutputPlaceholder(frameDoc);
        }
        if (outputConsole) outputConsole.style.display = "none";
        if (outputBadge) {
            outputBadge.innerText = "HTML/CSS Önizleme";
            outputBadge.style.color = "#38bdf8";
            outputBadge.style.background = "rgba(56,189,248,0.15)";
        }
        if (outputTitle) outputTitle.innerText = "Web Çıktısı";
    } else if (langKey === 'javascript' && getJsVisualPreviewStage(currentLessonId)) {
        const stage = getJsVisualPreviewStage(currentLessonId);
        if (outputFrame) {
            outputFrame.style.display = "block";
            const frameDoc = outputFrame.contentDocument || (outputFrame.contentWindow && outputFrame.contentWindow.document);
            if (frameDoc) {
                frameDoc.open();
                frameDoc.write(buildJsVisualSandboxDocument('', stage));
                frameDoc.close();
            }
        }
        if (outputConsole) outputConsole.style.display = "none";
        if (outputBadge) {
            outputBadge.innerText = "JS Canlı Arayüz + Konsol";
            outputBadge.style.color = "#fbbf24";
            outputBadge.style.background = "rgba(251,191,36,0.15)";
        }
        if (outputTitle) outputTitle.innerText = "Canlı Web & Konsol";
    } else {
        if (outputFrame) outputFrame.style.display = "none";
        if (outputConsole) {
            outputConsole.style.display = "block";
            outputConsole.innerHTML = `
                <div class="term-line term-prompt" style="color:#64748b; margin-bottom:6px;">[${langKey.toUpperCase()} Konsolu Hazır]</div>
                <div class="term-line" style="color:#94a3b8; font-style:italic; padding:10px 0;">(Çıktı almak için editöre kodunuzu yazıp 'Çalıştır' butonuna basın)</div>
            `;
        }
        if (outputBadge) {
            outputBadge.innerText = `${langKey.toUpperCase()} Console`;
            outputBadge.style.color = "#4ade80";
            outputBadge.style.background = "rgba(74,222,128,0.15)";
        }
        if (outputTitle) outputTitle.innerText = "Terminal / Konsol";
    }
}

// İnteraktif Ders Kodunu Çalıştır (Yalnızca Çalıştır butonuna basıldığında çalışır)
function runLessonCode() {
    hasRunCurrentCode = true;
    wakeIdeOutput('lesson', true);
    const aiLinesBox = document.getElementById("lesson-output-ai-lines");
    if (aiLinesBox) aiLinesBox.style.display = "none";

    const editor = document.getElementById("lesson-code-editor") || document.getElementById("code-editor");
    if (!editor) return;
    const code = editor.value;

    const outputFrame = document.getElementById("lesson-output-frame");
    const outputConsole = document.getElementById("lesson-output-console");
    const outputBadge = document.getElementById("lesson-output-badge");
    const outputTitle = document.getElementById("lesson-output-title");

    const langKey = getLanguageKey(selectedLang || (userProfile && userProfile.selectedLanguage) || 'html');

    if (langKey === 'html' || langKey === 'css') {
        if (outputFrame) outputFrame.style.display = "block";
        if (outputConsole) outputConsole.style.display = "none";
        if (outputBadge) {
            outputBadge.innerText = "HTML/CSS Önizleme";
            outputBadge.style.color = "#38bdf8";
            outputBadge.style.background = "rgba(56,189,248,0.15)";
        }
        if (outputTitle) outputTitle.innerText = "Web Çıktısı";

        if (outputFrame) {
            const frameDoc = outputFrame.contentDocument || outputFrame.contentWindow.document;
            const htmlCheck = validateStrictHtmlOutput(code);

            if (htmlCheck.empty) {
                renderHtmlOutputPlaceholder(frameDoc);
                window.lastRunCodeState = {
                    lang: langKey,
                    hasError: true,
                    error: 'Lütfen önce geçerli HTML etiketleriyle kodunuzu yazın.',
                    output: ''
                };
            } else if (!htmlCheck.valid) {
                renderHtmlOutputError(frameDoc, htmlCheck.error);
                window.lastRunCodeState = {
                    lang: langKey,
                    hasError: true,
                    error: htmlCheck.error,
                    output: ''
                };
            } else {
                const renderableHtml = sanitizeAutoTaskHtmlComment(code);
                frameDoc.open();
                frameDoc.write(buildHtmlPreviewDocument(renderableHtml, 'lesson'));
                frameDoc.close();
                if (!window.lastRunCodeState || !window.lastRunCodeState.hasError || window.lastRunCodeState.source !== 'lesson') {
                    window.lastRunCodeState = { lang: langKey, source: 'lesson', hasError: false, error: null, output: renderableHtml };
                }
            }
        }
    } else if (langKey === 'javascript' && getJsVisualPreviewStage(currentLessonId)) {
        const stage = getJsVisualPreviewStage(currentLessonId);
        if (outputFrame) outputFrame.style.display = "block";
        if (outputConsole) outputConsole.style.display = "none";
        if (outputBadge) {
            outputBadge.innerText = "JS Canlı Arayüz + Konsol";
            outputBadge.style.color = "#fbbf24";
            outputBadge.style.background = "rgba(251,191,36,0.15)";
        }
        if (outputTitle) outputTitle.innerText = "Canlı Web & Konsol";

        const strippedJs = stripCodeComments(code, langKey).trim();
        if (outputFrame) {
            const frameDoc = outputFrame.contentDocument || outputFrame.contentWindow.document;
            if (!strippedJs) {
                if (frameDoc) {
                    frameDoc.open();
                    frameDoc.write(buildJsVisualSandboxDocument('', stage));
                    frameDoc.close();
                }
                window.lastRunCodeState = { lang: 'javascript', source: 'lesson', hasError: true, error: 'Lütfen önce kodunuzu yazın.', output: '' };
                return;
            }
            try {
                new Function(code);
            } catch (jsSyntaxErr) {
                const errMsg = `JavaScript Sözdizimi Hatası (${jsSyntaxErr.name}): ${jsSyntaxErr.message}`;
                renderHtmlOutputError(frameDoc, errMsg);
                window.lastRunCodeState = { lang: 'javascript', source: 'lesson', hasError: true, error: errMsg, output: '' };
                return;
            }
            window.lastRunCodeState = { lang: 'javascript', source: 'lesson', hasError: false, error: null, output: 'JS Visual Preview Rendered' };
            if (frameDoc) {
                frameDoc.open();
                frameDoc.write(buildJsVisualSandboxDocument(code, stage));
                frameDoc.close();
            }
        }
    } else {
        if (outputFrame) outputFrame.style.display = "none";
        if (outputConsole) outputConsole.style.display = "block";
        if (outputBadge) {
            outputBadge.innerText = `${langKey.toUpperCase()} Console`;
            outputBadge.style.color = "#4ade80";
            outputBadge.style.background = "rgba(74,222,128,0.15)";
        }
        if (outputTitle) outputTitle.innerText = "Terminal / Konsol";

        if (outputConsole) {
            const strippedCode = stripCodeComments(code, langKey).trim();
            if (!strippedCode) {
                outputConsole.innerHTML = `
                    <div class="term-line term-prompt" style="color:#64748b; margin-bottom:6px;">[${langKey.toUpperCase()} Konsolu Hazır]</div>
                    <div class="term-line" style="color:#94a3b8; font-style:italic; padding:10px 0;">(Çıktı almak için editöre kodunuzu yazıp 'Çalıştır' butonuna basın)</div>
                `;
                window.lastRunCodeState = { lang: langKey, hasError: true, error: "Lütfen önce kodunuzu yazın." };
                return;
            }

            if (langKey === 'javascript') {
                runJavaScriptSandbox(code, outputConsole);
            } else if (langKey === 'python') {
                runPythonSandbox(code, outputConsole);
            } else if (langKey === 'csharp') {
                runCSharpSandbox(code, outputConsole);
            } else if (langKey === 'sql') {
                runSQLSandbox(code, outputConsole);
            } else if (langKey === 'cpp') {
                runCPPSandbox(code, outputConsole);
            }
        }
    }
}

let ideClipboardToastTimer = null;

function showIdeClipboardBlockedToast(reason = 'clipboard') {
    if (typeof document === 'undefined') return;
    let toast = document.getElementById('codplus-ide-clipboard-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'codplus-ide-clipboard-toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
    }

    let message = 'Ders ekranında kopyala-yapıştır devre dışıdır. Kodu kendin yazarak pratiğini geliştir!';
    if (reason === 'paste' || reason === 'drop') {
        message = 'Ders ekranında yapıştırma ve sürükle-bırak devre dışıdır. Kodu kendin yazarak pratiğini geliştir!';
    } else if (reason === 'copy' || reason === 'cut') {
        message = 'Ders ekranında kopyalama ve kesme devre dışıdır. Kodu kendin yazarak pratiğini geliştir!';
    }

    toast.innerHTML = `<i class="fa-solid fa-shield-halved" style="color:#38bdf8;"></i><span>${message}</span>`;
    toast.classList.add('visible');

    if (ideClipboardToastTimer) clearTimeout(ideClipboardToastTimer);
    ideClipboardToastTimer = setTimeout(() => {
        toast.classList.remove('visible');
    }, 2400);
}

function attachIdeEditorClipboardGuard(el) {
    if (!el || el._hasClipboardGuard) return;
    el._hasClipboardGuard = true;

    el.addEventListener('paste', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showIdeClipboardBlockedToast('paste');
    });

    el.addEventListener('copy', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showIdeClipboardBlockedToast('copy');
    });

    el.addEventListener('cut', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showIdeClipboardBlockedToast('cut');
    });

    el.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showIdeClipboardBlockedToast('drop');
    });

    el.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'none';
    });

    el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showIdeClipboardBlockedToast('contextmenu');
    });

    el.addEventListener('beforeinput', (e) => {
        if (['insertFromPaste', 'insertFromPasteAsQuotation', 'insertFromDrop', 'deleteByCut'].includes(e.inputType)) {
            e.preventDefault();
            showIdeClipboardBlockedToast(e.inputType === 'deleteByCut' ? 'cut' : 'paste');
        }
    });

    el.addEventListener('keydown', (e) => {
        const key = (e.key || '').toLowerCase();
        if ((e.ctrlKey || e.metaKey) && !e.altKey && ['c', 'v', 'x'].includes(key)) {
            e.preventDefault();
            e.stopPropagation();
            showIdeClipboardBlockedToast(key === 'v' ? 'paste' : 'copy');
            return;
        }
        if ((e.shiftKey || e.ctrlKey) && e.key === 'Insert') {
            e.preventDefault();
            e.stopPropagation();
            showIdeClipboardBlockedToast(e.shiftKey ? 'paste' : 'copy');
        }
    });
}

function attachReadonlyNoCopyGuard(el) {
    if (!el || el._hasNoCopyGuard) return;
    el._hasNoCopyGuard = true;

    ['copy', 'cut', 'dragstart', 'contextmenu'].forEach((evt) => {
        el.addEventListener(evt, (e) => {
            e.preventDefault();
            e.stopPropagation();
            showIdeClipboardBlockedToast('copy');
        });
    });
}

function setupIdeClipboardProtection() {
    // Yalnızca ders ekranındaki editör ve örnek/çıktı alanlarında kopyala-yapıştır engellenir.
    // Serbest çalışma alanı (#code-editor) kopyala-yapıştır için serbest bırakılır.
    attachIdeEditorClipboardGuard(document.getElementById('lesson-code-editor'));
    attachReadonlyNoCopyGuard(document.getElementById('theory-code-preview'));
    attachReadonlyNoCopyGuard(document.getElementById('lesson-expected-output'));
}

// Editör Dinleyicisi: Kullanıcı yazdıkça otomatik çıktı üretmez, yalnızca yeniden Çalıştır bayrağını sıfırlar
function setupLessonEditorAutoListeners() {
    setupIdeClipboardProtection();
    setupIdeOutputIdleWatchers();
    const editor = document.getElementById("lesson-code-editor");
    if (!editor || editor._hasAutoInputBound) return;
    editor._hasAutoInputBound = true;

    editor.addEventListener("input", () => {
        hasRunCurrentCode = false; // Kod değişti, dersi tamamlamadan önce tekrar Çalıştır'a basılmalı
    });
}

async function explainCurrentLessonCode() {
    wakeIdeOutput('lesson', true);
    const editor = document.getElementById("lesson-code-editor") || document.getElementById("code-editor");
    const frame = document.getElementById("lesson-output-frame");
    const consoleBox = document.getElementById("lesson-output-console");
    const aiLinesBox = document.getElementById("lesson-output-ai-lines");
    const badge = document.getElementById("lesson-output-badge");
    const title = document.getElementById("lesson-output-title");

    if (!editor || !aiLinesBox) return;

    const code = editor.value.trim();
    if (!code) {
        alert("Lütfen önce editöre açıklanmasını istediğiniz bir kod yazın.");
        return;
    }

    if (frame) frame.style.display = "none";
    if (consoleBox) consoleBox.style.display = "none";
    aiLinesBox.style.display = "block";

    if (title) title.innerText = "COD+ Koç — Satır Satır Analiz";
    if (badge) {
        badge.innerText = "COD+ AI Analizi";
        badge.style.background = "rgba(168,85,247,0.15)";
        badge.style.color = "#c084fc";
        badge.style.borderColor = "rgba(168,85,247,0.35)";
    }

    aiLinesBox.innerHTML = `<div style="text-align:center; padding:24px; color:#38bdf8;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><br><br>COD+ Koç ders kodunuzu satır satır analiz ediyor...</div>`;

    const langKey = getLanguageKey(selectedLang || (userProfile && userProfile.selectedLanguage) || 'html');
    const activeLessonObj = (typeof courseData !== "undefined" && Array.isArray(courseData))
        ? courseData.find(l => Number(l.id) === Number(typeof currentLessonId !== "undefined" ? currentLessonId : 0))
        : null;

    const aiRes = await requestAiExplainCode({
        code,
        language: langKey,
        isLesson: true,
        lessonId: (activeLessonObj && activeLessonObj.id) || (typeof currentLessonId !== "undefined" ? currentLessonId : null),
        lessonTitle: activeLessonObj ? activeLessonObj.title : null
    });

    if (aiRes.ok) {
        aiLinesBox.innerHTML = aiRes.html;
        return;
    }

    if (badge) {
        badge.innerText = "Yerel Analiz";
        badge.style.background = "rgba(245,158,11,0.14)";
        badge.style.color = "#fbbf24";
        badge.style.borderColor = "rgba(245,158,11,0.35)";
    }
    aiLinesBox.innerHTML = analyzeCodeLineByLine(code, langKey);
}

// Dersten Haritaya Çıkış ve Kaldığı Yerde Odaklanma
function exitLessonToMap() {
    switchView('map');
    scrollToActiveLesson(currentLessonId || unlockedLevel);
}

// Menüden İnteraktif Ders Ekranını Açma
function openCurrentLessonView() {
    const targetId = currentLessonId || unlockedLevel || 1;
    startLesson(targetId);
}

// --- AKTİF DİL ROZETİ VE DİL DEĞİŞTİRME UYARI MODALI ---
function updateActiveLanguageBadge(lang) {
    const l = lang || selectedLang || (userProfile && userProfile.selectedLanguage) || 'HTML';
    const nameEl = document.getElementById("dash-lang-name");
    const warnEl = document.getElementById("warn-current-lang");
    const trackDescEl = document.getElementById("dash-track-desc");

    const langDisplayNames = {
        'html': 'HTML5 & Web Geliştirme Temelleri',
        'css': 'CSS3 & Modern Görsel Tasarım',
        'javascript': 'JavaScript & Dinamik Web Programlama',
        'sql': 'SQL & İlişkisel Veritabanı Mimarisi',
        'python': 'Python 3 & Veri / Algoritma Geliştirme',
        'csharp': 'C# & .NET 9 Backend Programlama',
        'cpp': 'C++20 Yüksek Performans & Sistem Kodlama'
    };
    const key = getLanguageKey(l);
    const displayTitle = langDisplayNames[key] || `${l.toUpperCase()} Öğrenme Yolu`;

    const cleanNames = {
        'html': 'HTML5',
        'css': 'CSS3',
        'javascript': 'JavaScript',
        'sql': 'SQL',
        'python': 'Python',
        'csharp': 'C#',
        'cpp': 'C++'
    };
    const badgeName = cleanNames[key] || l.toUpperCase();

    if (nameEl) nameEl.innerText = badgeName;
    if (warnEl) warnEl.innerText = badgeName;
    if (trackDescEl) trackDescEl.innerText = displayTitle;
}

function openLanguageSwitchModal() {
    updateActiveLanguageBadge();
    const modal = document.getElementById("lang-switch-warning-modal");
    if (modal) modal.classList.remove("hidden");
}

function closeLanguageSwitchModal() {
    const modal = document.getElementById("lang-switch-warning-modal");
    if (modal) modal.classList.add("hidden");
}

function confirmProceedToNewLanguage() {
    closeLanguageSwitchModal();
    const dashboard = document.getElementById("dashboard");
    const onboarding = document.getElementById("onboarding");
    if (dashboard) dashboard.classList.add("hidden");
    if (onboarding) onboarding.classList.remove("hidden");
    goToDirectLanguageSelect();
}

// --- ÇOKLU DİL SANDBOX & SERBEST KOD ÇALIŞTIRMA MOTORU ---
let activeSandboxLang = 'HTML';

const sandboxTemplates = {
    HTML: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; color: #1e293b; }
    h1 { color: #2563eb; margin-bottom: 8px; }
    p { font-size: 15px; line-height: 1.5; }
    .card { background: white; padding: 20px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; }
    .btn { background: #3b82f6; color: white; border: none; padding: 10px 18px; border-radius: 8px; cursor: pointer; font-weight: 600; margin-top: 10px; }
    .btn:hover { background: #2563eb; }
  </style>
</head>
<body>
  <div class="card">
    <h1>🚀 COD+ Canlı HTML5 Önizleme</h1>
    <p>Bu alanda HTML, CSS ve JavaScript bileşenlerinizi canlı olarak deneyebilirsiniz.</p>
    <button class="btn" onclick="alert('COD+ Canlı Önizleme Testi Başarılı!')">Tıkla & Test Et</button>
  </div>
</body>
</html>`,
    JavaScript: `// JavaScript (ES6+ / Node.js) Konsol Ortamı
console.log("🚀 JavaScript Konsol Motoru Başlatıldı!");

const kullanici = {
    ad: "Deniz",
    seviye: "Frontend Geliştirici",
    xp: 350
};

console.log("Kullanıcı Profili:", kullanici);

function selamlama(isim) {
    return \`Hoş geldin \${isim}! Kodlamaya devam et 💡\`;
}

console.log(selamlama(kullanici.ad));

const diller = ["HTML5", "CSS3", "JavaScript", "Python", "C#", "SQL", "C++"];
console.log("Desteklenen Diller (" + diller.length + "):", diller.join(", "));`,
    Python: `# Python 3.12 Konsol Ortamı
print("🐍 Python 3.12 Simülasyon Konsolu Başlatıldı")
print("=" * 45)

kullanici_adi = "Deniz"
ogrenilen_diller = ["Python", "HTML", "C#", "SQL", "C++"]

print(f"Geliştirici: {kullanici_adi}")
print(f"Aktif Dil Sayısı: {len(ogrenilen_diller)}")

print("\\nÖğrenme Listesi:")
for sira, dil in enumerate(ogrenilen_diller, 1):
    print(f" [{sira}] {dil}")

xp = 420
if xp >= 300:
    print("\\n✅ Durum: Başarılı! Bir sonraki seviyeye geçmeye hazırsınız.")
else:
    print("\\n⏳ Durum: Pratik yapmaya devam edin.")`,
    CSharp: `// C# (.NET 9) Kurumsal Konsol Uygulaması
using System;
using System.Collections.Generic;

namespace CodPlusApplication
{
    class Program
    {
        static void Main(string[] args)
        {
            Console.WriteLine("⚡ Microsoft .NET 9.0 Runtime Başlatıldı");
            Console.WriteLine("---------------------------------------------");

            string ogrenci = "Deniz";
            int tamamlananDers = 12;
            int toplamPuan = 600;

            Console.WriteLine($"Öğrenci: {ogrenci}");
            Console.WriteLine($"Ders Durumu: {tamamlananDers} ders tamamlandı (Puan: {toplamPuan})");

            var moduller = new List<string> { "Değişkenler", "Koşullar", "Döngüler", "OOP Mimarisi" };
            Console.WriteLine("\\nTamamlanan Modüller:");
            foreach (var mod in moduller)
            {
                Console.WriteLine($" -> [OK] {mod}");
            }

            Console.WriteLine("\\nC# Derleme ve Çalıştırma Başarılı!");
        }
    }
}`,
    SQL: `-- PostgreSQL 16 / SQL Veritabanı Konsolu
CREATE TABLE IF NOT EXISTS ogrenciler (
    id SERIAL PRIMARY KEY,
    ad VARCHAR(50) NOT NULL,
    dil VARCHAR(20) NOT NULL,
    puan INT DEFAULT 0
);

INSERT INTO ogrenciler (id, ad, dil, puan) VALUES
    (1, 'Burak', 'HTML', 95),
    (2, 'Ayşe', 'Python', 92),
    (3, 'Can', 'C#', 88),
    (4, 'Deniz', 'SQL', 98);

SELECT id, ad, dil, puan 
FROM ogrenciler 
WHERE puan >= 90 
ORDER BY puan DESC;`,
    CPP: `// C++20 Sistem ve Performans Konsolu
#include <iostream>
#include <vector>
#include <string>

int main() {
    std::cout << "🚀 C++20 Modern Motor Başlatıldı!" << std::endl;
    std::cout << "------------------------------------------" << std::endl;

    std::string ogrenci = "Deniz";
    int ramKullanimiKb = 1024;

    std::cout << "Geliştirici: " << ogrenci << std::endl;
    std::cout << "Bellek Kullanımı: " << ramKullanimiKb << " KB" << std::endl;

    std::vector<std::string> sistemKonulari = {"Pointers", "Memory Safety", "STL Algorithms"};
    
    std::cout << "\\nSistem Konuları:" << std::endl;
    for(const auto& konu : sistemKonulari) {
        std::cout << " * " << konu << std::endl;
    }

    std::cout << "\\nProgram başarıyla sonlandı (Exit Code 0)." << std::endl;
    return 0;
}`
};

const sandboxCodeCache = { ...sandboxTemplates };

const SANDBOX_LANG_META = {
    HTML: { title: "Canlı Tarayıcı Çıktısı", badge: "HTML Renderer", badgeColor: "#f97316" },
    JavaScript: { title: "Node.js / JS Konsolu", badge: "V8 JS Engine", badgeColor: "#facc15" },
    Python: { title: "Python 3 Terminal Çıktısı", badge: "Python 3.12 Engine", badgeColor: "#4ade80" },
    CSharp: { title: "C# .NET Konsol Çıktısı", badge: ".NET 9 CLR", badgeColor: "#a855f7" },
    SQL: { title: "SQL Sorgu & Tablo Sonucu", badge: "SQL Query Engine", badgeColor: "#0ea5e9" },
    CPP: { title: "C++ Derlenmiş Konsol Çıktısı", badge: "GCC C++20 Runtime", badgeColor: "#38bdf8" }
};

function applySandboxHeaderMeta(langKey) {
    const titleEl = document.getElementById("output-header-title");
    const badgeEl = document.getElementById("output-engine-badge");
    const iconEl = document.getElementById("output-header-icon");
    const meta = SANDBOX_LANG_META[langKey] || SANDBOX_LANG_META.HTML;
    if (titleEl) titleEl.innerText = meta.title;
    if (iconEl) iconEl.className = "fa-solid fa-terminal";
    if (badgeEl) {
        badgeEl.innerText = meta.badge;
        badgeEl.style.color = meta.badgeColor;
        badgeEl.style.borderColor = meta.badgeColor;
        badgeEl.style.background = `${meta.badgeColor}22`;
    }
}

function switchSandboxLang(langKey, forceCode = null) {
    const editor = document.getElementById("code-editor");
    if (editor && !forceCode) {
        sandboxCodeCache[activeSandboxLang] = editor.value;
    }

    activeSandboxLang = langKey;

    // Sekmelerin UI güncellemesi
    const tabs = document.querySelectorAll("#sandbox-lang-tabs .ide-tab");
    tabs.forEach(tab => {
        const tLang = tab.getAttribute("data-sandbox-lang");
        if (tLang === langKey) {
            tab.classList.add("active");
            tab.style.background = "rgba(30,41,59,0.9)";
            tab.style.color = "#ffffff";
            tab.style.fontWeight = "600";
        } else {
            tab.classList.remove("active");
            tab.style.background = "transparent";
            tab.style.color = "#94a3b8";
            tab.style.fontWeight = "normal";
        }
    });

    // Editör kodunu yerleştir
    if (editor) {
        editor.value = forceCode !== null ? forceCode : (sandboxCodeCache[langKey] || sandboxTemplates[langKey] || "");
    }

    // Başlık ve Badge Güncellemesi
    const outputFrame = document.getElementById("output-frame");
    const outputConsole = document.getElementById("output-console");
    applySandboxHeaderMeta(langKey);

    // Görünüm seçimi (HTML için iframe, konsol dilleri için outputConsole)
    if (langKey === 'HTML') {
        if (outputFrame) outputFrame.style.display = "block";
        if (outputConsole) outputConsole.style.display = "none";
    } else {
        if (outputFrame) outputFrame.style.display = "none";
        if (outputConsole) outputConsole.style.display = "block";
    }

    runCode();
}

// --- KATI DİL SÖZDİZİMİ DENETİMİ (CROSS-LANGUAGE SYNTAX VALIDATOR) ---
// Kullanıcı HTML sekmesindeyken Python, C#, SQL vb. yazarsa çalıştırmayı kesinlikle engeller!
function validateCodeLanguage(code, lang) {
    const trimmed = code.trim();
    if (!trimmed) return { valid: true };

    if (lang === 'HTML') {
        const hasPythonKeywords = /^\s*(def\s+\w+\s*\(|print\s*\(|import\s+\w+|from\s+\w+\s+import|elif\s+.+:|if\s+__name__\s*==)/m.test(code);
        const hasHtmlTags = /<\s*([a-zA-Z0-9]+)(\s+[^>]*)?>/i.test(code);

        if (hasPythonKeywords && !hasHtmlTags) {
            return {
                valid: false,
                detectedLang: "Python",
                message: "⛔ ÇALIŞTIRMA ENGELLENDİ: Şu anda 'HTML' sekmesindesiniz, ancak editöre Python kodu yazdınız!\n\nHTML tarayıcı motoru Python kodlarını ('print', 'def', vb.) doğrudan çalıştıramaz. Lütfen yukarıdaki sekmelerden 'main.py' sekmesine geçin veya HTML/CSS/JS etiketleri yazın."
            };
        }

        const hasCSharpKeywords = /^\s*(using\s+System|Console\.(WriteLine|Write)|namespace\s+\w+|public\s+class\s+\w+)/m.test(code);
        if (hasCSharpKeywords && !hasHtmlTags) {
            return {
                valid: false,
                detectedLang: "C#",
                message: "⛔ ÇALIŞTIRMA ENGELLENDİ: Şu anda 'HTML' sekmesindesiniz, ancak editöre C# (.NET) kodu yazdınız!\n\nHTML motorunda C# kodu çalıştırılamaz. Lütfen yukarıdaki sekmelerden 'Program.cs' sekmesine geçin."
            };
        }

        const hasCppKeywords = /^\s*(#include\s*<iostream>|std::cout|int\s+main\s*\()/m.test(code);
        if (hasCppKeywords && !hasHtmlTags) {
            return {
                valid: false,
                detectedLang: "C++",
                message: "⛔ ÇALIŞTIRMA ENGELLENDİ: Şu anda 'HTML' sekmesindesiniz, ancak editöre C++ kodu yazdınız!\n\nHTML motorunda C++ kodu çalıştırılamaz. Lütfen yukarıdaki sekmelerden 'main.cpp' sekmesine geçin."
            };
        }

        const hasSqlKeywords = /^\s*(SELECT\s+.+\s+FROM|CREATE\s+TABLE|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM)/im.test(code);
        if (hasSqlKeywords && !hasHtmlTags) {
            return {
                valid: false,
                detectedLang: "SQL",
                message: "⛔ ÇALIŞTIRMA ENGELLENDİ: Şu anda 'HTML' sekmesindesiniz, ancak editöre SQL sorgusu yazdınız!\n\nLütfen yukarıdaki sekmelerden 'query.sql' sekmesine geçin."
            };
        }
    }

    if (lang === 'Python') {
        const hasHtmlTags = /^\s*<!DOCTYPE\s+html|<\s*(html|body|div|p|h1|h2|h3|span|button|table)(\s+[^>]*)?>/im.test(code);
        if (hasHtmlTags) {
            return {
                valid: false,
                detectedLang: "HTML",
                message: "⛔ ÇALIŞTIRMA ENGELLENDİ: Şu anda 'Python' sekmesindesiniz, ancak HTML etiketleri yazdınız!\n\nPython sözdizimi HTML etiketlerini tanımaz. Lütfen HTML için 'index.html' sekmesine geçin."
            };
        }
        const hasCSharpKeywords = /^\s*(using\s+System|Console\.(WriteLine|Write)|public\s+class)/m.test(code);
        if (hasCSharpKeywords) {
            return {
                valid: false,
                detectedLang: "C#",
                message: "⛔ ÇALIŞTIRMA ENGELLENDİ: Python sekmesindesiniz ancak C# kodu yazdınız! Lütfen 'Program.cs' sekmesine geçin."
            };
        }
    }

    if (lang === 'CSharp') {
        const hasHtmlTags = /^\s*<!DOCTYPE\s+html|<\s*(html|body|div|p|h1|h2)(\s+[^>]*)?>/im.test(code);
        if (hasHtmlTags) {
            return {
                valid: false,
                detectedLang: "HTML",
                message: "⛔ ÇALIŞTIRMA ENGELLENDİ: C# (.NET) sekmesinde HTML etiketleri çalıştırılamaz. Lütfen 'index.html' sekmesine geçin."
            };
        }
        const hasPythonKeywords = /^\s*(def\s+\w+\s*\(|print\s*\(|import\s+\w+)/m.test(code);
        if (hasPythonKeywords && !code.includes("Console.Write")) {
            return {
                valid: false,
                detectedLang: "Python",
                message: "⛔ ÇALIŞTIRMA ENGELLENDİ: C# (.NET) sekmesindesiniz ancak Python kodu ('print', 'def', vb.) yazdınız! Lütfen 'main.py' sekmesine geçin."
            };
        }
    }

    if (lang === 'SQL') {
        const hasHtmlTags = /^\s*<!DOCTYPE\s+html|<\s*(html|body|div|p)(\s+[^>]*)?>/im.test(code);
        if (hasHtmlTags) {
            return {
                valid: false,
                detectedLang: "HTML",
                message: "⛔ ÇALIŞTIRMA ENGELLENDİ: SQL sekmesinde HTML etiketleri çalıştırılamaz. Lütfen 'index.html' sekmesine geçin."
            };
        }
        const hasPythonKeywords = /^\s*(def\s+\w+|print\s*\(|import\s+\w+)/m.test(code);
        if (hasPythonKeywords) {
            return {
                valid: false,
                detectedLang: "Python",
                message: "⛔ ÇALIŞTIRMA ENGELLENDİ: SQL sekmesindesiniz ancak Python kodu yazdınız! Lütfen 'main.py' sekmesine geçin."
            };
        }
    }

    if (lang === 'CPP') {
        const hasHtmlTags = /^\s*<!DOCTYPE\s+html|<\s*(html|body|div|p)(\s+[^>]*)?>/im.test(code);
        if (hasHtmlTags) {
            return {
                valid: false,
                detectedLang: "HTML",
                message: "⛔ ÇALIŞTIRMA ENGELLENDİ: C++ derleyicisinde HTML etiketleri çalıştırılamaz. Lütfen 'index.html' sekmesine geçin."
            };
        }
        const hasPythonKeywords = /^\s*(def\s+\w+|print\s*\(|import\s+\w+)/m.test(code);
        if (hasPythonKeywords && !code.includes("std::cout")) {
            return {
                valid: false,
                detectedLang: "Python",
                message: "⛔ ÇALIŞTIRMA ENGELLENDİ: C++ sekmesindesiniz ancak Python kodu yazdınız! Lütfen 'main.py' sekmesine geçin."
            };
        }
    }

    return { valid: true };
}

function runCode() {
    hasRunCurrentCode = true;
    wakeIdeOutput('sandbox', true);
    applySandboxHeaderMeta(activeSandboxLang || 'HTML');
    const aiLinesBox = document.getElementById("output-ai-lines");
    if (aiLinesBox) aiLinesBox.style.display = "none";

    const editor = document.getElementById("code-editor");
    if (!editor) return;
    const code = editor.value;
    const outputFrame = document.getElementById("output-frame");
    const outputConsole = document.getElementById("output-console");

    // 1. DİL UYUŞMAZLIK KONTROLÜ
    const validation = validateCodeLanguage(code, activeSandboxLang);
    if (!validation.valid) {
        if (outputFrame) {
            const frameDoc = outputFrame.contentDocument || outputFrame.contentWindow.document;
            frameDoc.open();
            frameDoc.write(`
                <div style="font-family: system-ui, sans-serif; padding: 24px; background: #fff1f2; border: 2px solid #f43f5e; border-radius: 12px; color: #9f1239; margin: 15px;">
                    <div style="font-size: 18px; font-weight: bold; margin-bottom: 8px; display:flex; align-items:center; gap:8px;">
                        ⚠️ DİL UYUŞMAZLIĞI HATASI
                    </div>
                    <div style="font-size: 13.5px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(validation.message)}</div>
                </div>
            `);
            frameDoc.close();
        }
        if (outputConsole) {
            outputConsole.innerHTML = `
                <div class="term-line term-err" style="color: #f43f5e; font-weight: bold; font-size: 14px; margin-bottom: 8px;">
                    ✖ [KOD ÇALIŞTIRMA ENGELLENDİ]
                </div>
                <div class="term-line term-warn" style="color: #fbbf24; white-space: pre-wrap; line-height: 1.6; font-size: 13px;">
                    ${escapeHtml(validation.message)}
                </div>
            `;
        }
        return; // ÇALIŞTIRMAYI DURDUR!
    }

    // 2. AKTİF DİLE GÖRE ÇALIŞTIRICI
    if (activeSandboxLang === 'HTML') {
        if (outputFrame) outputFrame.style.display = "block";
        if (outputConsole) outputConsole.style.display = "none";

        const frameDoc = outputFrame.contentDocument || outputFrame.contentWindow.document;
        const htmlCheck = validateStrictHtmlOutput(code);
        if (htmlCheck.empty) {
            renderHtmlOutputPlaceholder(frameDoc);
        } else if (!htmlCheck.valid) {
            renderHtmlOutputError(frameDoc, htmlCheck.error);
        } else {
            const renderableHtml = sanitizeAutoTaskHtmlComment(code);
            frameDoc.open();
            frameDoc.write(buildHtmlPreviewDocument(renderableHtml, 'sandbox'));
            frameDoc.close();
        }
    } else {
        if (outputFrame) outputFrame.style.display = "none";
        if (outputConsole) outputConsole.style.display = "block";

        if (activeSandboxLang === 'JavaScript') {
            runJavaScriptSandbox(code, outputConsole);
        } else if (activeSandboxLang === 'Python') {
            runPythonSandbox(code, outputConsole);
        } else if (activeSandboxLang === 'CSharp') {
            runCSharpSandbox(code, outputConsole);
        } else if (activeSandboxLang === 'SQL') {
            runSQLSandbox(code, outputConsole);
        } else if (activeSandboxLang === 'CPP') {
            runCPPSandbox(code, outputConsole);
        }
    }
}

function runJavaScriptSandbox(code, outputConsole) {
    const headerHtml = `<div class="term-line term-prompt" style="color:#64748b; margin-bottom:8px;">[Node.js v20.11 / V8 Console Active]</div>`;
    outputConsole.innerHTML = headerHtml;
    const logs = [];
    const origLog = console.log;
    const origWarn = console.warn;
    const origErr = console.error;
    let emptyNoticeRendered = false;

    const pushLog = (type, text) => {
        const str = String(text);
        logs.push({ type, text: str });
        if (emptyNoticeRendered) {
            outputConsole.innerHTML = headerHtml;
            emptyNoticeRendered = false;
        }
        const color = type === 'err' ? '#f43f5e' : (type === 'warn' ? '#fbbf24' : '#e2e8f0');
        outputConsole.innerHTML += `<div class="term-line" style="color:${color}; white-space:pre-wrap; margin-bottom:4px;">${escapeHtml(str)}</div>`;
        if (!window.lastRunCodeState || !window.lastRunCodeState.hasError) {
            window.lastRunCodeState = {
                lang: "javascript",
                hasError: false,
                error: null,
                output: logs.map(l => l.text).join("\n")
            };
        }
    };

    // DOM & Web API Mock Ortamı (Derslerdeki DOM, Olay, Zamanlayıcı, LocalStorage ve Fetch API'leri için)
    const mockStorage = {};
    const fakeLocalStorage = {
        setItem: (k, v) => { mockStorage[k] = String(v); pushLog('out', `[LocalStorage] '${k}' = '${v}' kaydedildi.`); },
        getItem: (k) => (Object.prototype.hasOwnProperty.call(mockStorage, k) ? mockStorage[k] : null),
        removeItem: (k) => { delete mockStorage[k]; pushLog('out', `[LocalStorage] '${k}' silindi.`); },
        clear: () => { for (let k in mockStorage) delete mockStorage[k]; }
    };

    function createMockElement(tag, id, cls) {
        const classSet = new Set(cls ? cls.split(' ') : []);
        const el = {
            tagName: (tag || 'DIV').toUpperCase(),
            id: id || '',
            className: cls || '',
            value: 'Yeni Görev',
            textContent: 'Örnek İçerik',
            innerText: 'Örnek İçerik',
            innerHTML: '<span>Örnek İçerik</span>',
            dataset: { id: '1', action: 'kaydet' },
            children: [],
            style: {},
            appendChild: (child) => {
                el.children.push(child);
                pushLog('out', `[DOM] <${(child && child.tagName) || 'EL'}> eklendi.`);
                return child;
            },
            removeChild: (child) => child,
            remove: () => {},
            closest: () => el,
            matches: (sel) => {
                if (!sel) return false;
                const s = String(sel).trim();
                if (s.startsWith('.')) return classSet.has(s.slice(1));
                if (s.startsWith('#')) return el.id === s.slice(1);
                return el.tagName === s.toUpperCase();
            },
            setAttribute: (k, v) => { el[k] = v; },
            getAttribute: (k) => (el[k] !== undefined ? el[k] : null),
            classList: {
                add: (c) => { classSet.add(c); el.className = Array.from(classSet).join(' '); pushLog('out', `[DOM] #${el.id || el.tagName} classList.add('${c}') uygulandı.`); },
                remove: (c) => { classSet.delete(c); el.className = Array.from(classSet).join(' '); pushLog('out', `[DOM] #${el.id || el.tagName} classList.remove('${c}') uygulandı.`); },
                toggle: (c) => {
                    if (classSet.has(c)) classSet.delete(c); else classSet.add(c);
                    el.className = Array.from(classSet).join(' ');
                    pushLog('out', `[DOM] #${el.id || el.tagName} classList.toggle('${c}') -> ${classSet.has(c)}`);
                },
                contains: (c) => classSet.has(c)
            },
            addEventListener: (evt, handler) => {
                pushLog('out', `[Event] #${el.id || el.tagName} '${evt}' dinleyicisi eklendi.`);
                if (evt === 'click' || evt === 'submit' || evt === 'change' || evt === 'input') {
                    try { handler({ preventDefault: () => {}, target: el }); } catch (e) {}
                }
            }
        };
        return el;
    }

    const fakeDocument = {
        body: createMockElement('body', 'body', ''),
        getElementById: (id) => createMockElement('div', id, ''),
        querySelector: (sel) => {
            const clean = (sel || '').replace(/^[#.]/, '');
            return createMockElement('button', clean, sel && sel.startsWith('.') ? clean : '');
        },
        querySelectorAll: () => [createMockElement('div', 'elem1', ''), createMockElement('div', 'elem2', '')],
        createElement: (tag) => createMockElement(tag, '', '')
    };

    const customConsole = {
        log: (...args) => pushLog('out', args.map(a => (a !== null && typeof a === 'object') ? JSON.stringify(a) : String(a)).join(' ')),
        warn: (...args) => pushLog('warn', args.join(' ')),
        error: (...args) => pushLog('err', args.join(' '))
    };

    const fakeFetch = (url, opts) => {
        const method = (opts && opts.method) ? String(opts.method).toUpperCase() : 'GET';
        pushLog('out', `[Fetch] ${method} ${url} -> 200 OK`);
        const payload = { id: 1, ad: 'COD+ Öğrenci', puan: 95, durum: 'Aktif', metod: method };
        return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => payload,
            text: async () => JSON.stringify(payload)
        });
    };

    const fakeSetTimeout = (fn, ms) => {
        pushLog('out', `[Zamanlayıcı] ${ms || 0}ms çalıştırıldı`);
        if (typeof fn === 'function') {
            try { fn(); } catch (e) { pushLog('err', `❌ Zamanlayıcı Hatası: ${e.message}`); }
        }
        return 1;
    };

    const fakeSetInterval = (fn, ms) => {
        pushLog('out', `[Periyodik Zamanlayıcı] ${ms || 0}ms tetiklendi`);
        if (typeof fn === 'function') {
            try { fn(); } catch (e) { pushLog('err', `❌ Periyodik Hata: ${e.message}`); }
        }
        return 1;
    };

    const fakeAlert = (msg) => pushLog('out', `🔔 [Uyarı] ${String(msg ?? '')}`);
    const fakeWindow = { document: fakeDocument, localStorage: fakeLocalStorage, fetch: fakeFetch, alert: fakeAlert };

    try {
        console.log = customConsole.log;
        console.warn = customConsole.warn;
        console.error = customConsole.error;

        const sandboxFunc = new Function(
            'document', 'window', 'localStorage', 'console',
            'fetch', 'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'alert',
            code
        );
        sandboxFunc(
            fakeDocument, fakeWindow, fakeLocalStorage, customConsole,
            fakeFetch, fakeSetTimeout, fakeSetInterval, () => {}, () => {}, fakeAlert
        );

        if (logs.length === 0) {
            emptyNoticeRendered = true;
            outputConsole.innerHTML += `<div class="term-line" style="color:#94a3b8; font-style:italic;">(Kod hatasız çalıştı, herhangi bir console.log çıktısı üretilmedi.)</div>`;
            window.lastRunCodeState = { lang: "javascript", hasError: false, error: null, output: "" };
        } else {
            window.lastRunCodeState = { lang: "javascript", hasError: false, error: null, output: logs.map(l => l.text).join("\n") };
        }
    } catch (err) {
        outputConsole.innerHTML += `
            <div class="term-line term-err" style="color:#f43f5e; margin-top:6px;">
                ❌ JavaScript Hata (${err.name}): ${escapeHtml(err.message)}
            </div>
        `;
        window.lastRunCodeState = { lang: "javascript", hasError: true, error: err.name + ": " + err.message, output: "" };
    } finally {
        console.log = origLog;
        console.warn = origWarn;
        console.error = origErr;
    }
}

function runPythonSandbox(code, outputConsole) {
    outputConsole.innerHTML = `
        <div class="term-line term-prompt" style="color:#4ade80; margin-bottom:6px;">
            🐍 Python 3.12.2 (main, Oct 2026) [GCC / COD+ Sandboxed Engine]
        </div>
        <div class="term-line" style="color:#475569; margin-bottom:10px;">
            -------------------------------------------------------------
        </div>
    `;

    function reportPyError(errMsg) {
        outputConsole.innerHTML += `<div class="term-line term-err" style="color:#f43f5e; font-weight:bold; margin-top:6px;"><i class="fa-solid fa-circle-xmark"></i> ${escapeHtml(errMsg)}</div>`;
        window.lastRunCodeState = { lang: 'python', hasError: true, error: errMsg, output: '' };
    }

    function analyzePyLine(rawLine, state) {
        let out = '';
        let parenDelta = 0;
        let bracketDelta = 0;
        let braceDelta = 0;
        let hasColonOutside = false;
        let hasTripleEqOutside = false;
        let hasJsLogicalOutside = false;

        for (let idx = 0; idx < rawLine.length; idx++) {
            const ch = rawLine[idx];
            const next3 = rawLine.slice(idx, idx + 3);
            const next2 = rawLine.slice(idx, idx + 2);

            if (state.tripleQuote) {
                out += ch;
                if (next3 === state.tripleQuote) {
                    out += rawLine.slice(idx + 1, idx + 3);
                    idx += 2;
                    state.tripleQuote = null;
                }
                continue;
            }

            if (state.singleQuote) {
                out += ch;
                if (ch === '\\' && idx + 1 < rawLine.length) {
                    out += rawLine[idx + 1];
                    idx++;
                    continue;
                }
                if (ch === state.singleQuote) {
                    state.singleQuote = null;
                }
                continue;
            }

            if (next3 === '"""' || next3 === "'''") {
                state.tripleQuote = next3;
                out += next3;
                idx += 2;
                continue;
            }

            if (ch === '#') {
                break; // Inline veya tam satır yorumu string dışında başlar
            }

            out += ch;
            if (ch === '"' || ch === "'") {
                state.singleQuote = ch;
            } else if (ch === '(') parenDelta++;
            else if (ch === ')') parenDelta--;
            else if (ch === '[') bracketDelta++;
            else if (ch === ']') bracketDelta--;
            else if (ch === '{') braceDelta++;
            else if (ch === '}') braceDelta--;
            else if (ch === ':') hasColonOutside = true;
            else if ((ch === '=' || ch === '!') && next3 === (ch === '=' ? '===' : '!==')) {
                hasTripleEqOutside = true;
            } else if (next2 === '&&' || next2 === '||') {
                hasJsLogicalOutside = true;
            }
        }

        const unclosedLineQuote = state.singleQuote;
        state.singleQuote = null; // Tek satırlık tırnak satır sonunda kapanmış olmalı

        return {
            codePart: out.trim(),
            unclosedLineQuote,
            parenDelta,
            bracketDelta,
            braceDelta,
            hasColonOutside,
            hasTripleEqOutside,
            hasJsLogicalOutside
        };
    }

    function hasStandaloneEqInCondition(condStr) {
        let q = null;
        let depth = 0;
        for (let k = 0; k < condStr.length; k++) {
            const c = condStr[k];
            if (q) {
                if (c === '\\') k++;
                else if (c === q) q = null;
                continue;
            }
            if (c === '"' || c === "'") { q = c; continue; }
            if (c === '(' || c === '[' || c === '{') { depth++; continue; }
            if (c === ')' || c === ']' || c === '}') { depth--; continue; }
            if (depth === 0 && c === '=') {
                const prev = k > 0 ? condStr[k - 1] : '';
                const next = k + 1 < condStr.length ? condStr[k + 1] : '';
                if (!'=!<>:'.includes(prev) && next !== '=') return true;
            }
        }
        return false;
    }

    const lines = code.split('\n');
    const parseState = { tripleQuote: null, singleQuote: null };
    let parenDepth = 0;
    let bracketDepth = 0;
    let braceDepth = 0;
    let firstUnclosedBracketLine = -1;
    const indentStack = [0];
    let expectIndent = false;
    let expectIndentLine = -1;
    const cleanCodeLines = [];

    // 1. KATI SÖZDİZİMİ (SYNTAX & INDENTATION) DENETİMİ
    for (let idx = 0; idx < lines.length; idx++) {
        const rawLine = lines[idx];
        const prevContainerDepth = parenDepth + bracketDepth + braceDepth;
        const wasInTriple = !!parseState.tripleQuote;
        const info = analyzePyLine(rawLine, parseState);
        const trimmed = info.codePart;

        if (info.unclosedLineQuote) {
            reportPyError(`SyntaxError: Kapatılmamış tırnak işareti (EOL while scanning string literal - Satır ${idx + 1})`);
            return;
        }

        if (info.hasTripleEqOutside) {
            reportPyError(`SyntaxError: Geçersiz operatör! Python'da eşitlik kontrolü için '==' kullanılır. (Satır ${idx + 1})`);
            return;
        }

        if (info.hasJsLogicalOutside) {
            reportPyError(`SyntaxError: Geçersiz mantıksal operatör ('&&' / '||'). Python'da metinsel mantık bağlaçları kullanılır. (Satır ${idx + 1})`);
            return;
        }

        const hadOpenBefore = (parenDepth + bracketDepth + braceDepth) > 0;
        parenDepth += info.parenDelta;
        bracketDepth += info.bracketDelta;
        braceDepth += info.braceDelta;

        if (parenDepth < 0 || bracketDepth < 0 || braceDepth < 0) {
            reportPyError(`SyntaxError: Fazladan kapanış parantezi (Satır ${idx + 1})`);
            return;
        }
        if ((parenDepth > 0 || bracketDepth > 0 || braceDepth > 0) && !hadOpenBefore) {
            firstUnclosedBracketLine = idx + 1;
        } else if (parenDepth === 0 && bracketDepth === 0 && braceDepth === 0) {
            firstUnclosedBracketLine = -1;
        }

        cleanCodeLines.push(trimmed);
        if (!trimmed || wasInTriple) continue;

        if (prevContainerDepth === 0) {
            const lineIndentMatch = rawLine.match(/^(\s*)/);
            const lineIndent = lineIndentMatch ? lineIndentMatch[1].replace(/\t/g, '    ').length : 0;
            if (expectIndent) {
                if (lineIndent <= indentStack[indentStack.length - 1]) {
                    reportPyError(`IndentationError: expected an indented block (Satır ${idx + 1})`);
                    return;
                }
                indentStack.push(lineIndent);
                expectIndent = false;
            } else {
                if (lineIndent > indentStack[indentStack.length - 1]) {
                    reportPyError(`IndentationError: unexpected indent (Satır ${idx + 1})`);
                    return;
                }
                while (indentStack.length > 1 && lineIndent < indentStack[indentStack.length - 1]) {
                    indentStack.pop();
                }
                if (lineIndent !== indentStack[indentStack.length - 1]) {
                    reportPyError(`IndentationError: unindent does not match any outer indentation level (Satır ${idx + 1})`);
                    return;
                }
            }
        }

        // Python 2 tarzı parantezsiz print kontrolü (print "merhaba" veya print 123)
        if (/^print\s+["'0-9a-zA-Z_]/.test(trimmed) && !/^print\s*\(/.test(trimmed)) {
            reportPyError(`SyntaxError: Missing parentheses in call to 'print'. Did you mean print(${trimmed.replace(/^print\s+/, '')})? (Satır ${idx + 1})`);
            return;
        }

        // print yazım hataları (prin, prnt, printf, echo vb.)
        if (/^(prin|prnt|printf|echo|prntf)\s*\(/.test(trimmed)) {
            const typo = trimmed.match(/^([a-zA-Z_]+)/)[1];
            reportPyError(`NameError: name '${typo}' is not defined. (Python'da ekrana yazdırmak için 'print' fonksiyonu kullanılır - Satır ${idx + 1})`);
            return;
        }

        // 'else if' kontrolü (Python'da 'elif' kullanılır)
        if (/^else\s+if\b/.test(trimmed)) {
            reportPyError(`SyntaxError: Geçersiz sözdizimi 'else if'. Python'da koşullu dallanma için 'elif' kullanılır. (Satır ${idx + 1})`);
            return;
        }

        // Blok sonu / tek satır blok iki nokta (:) kontrolü
        if (prevContainerDepth === 0 && /^(if|elif|else|for|while|def|class|try|except|finally|with)\b/.test(trimmed)) {
            if (!info.hasColonOutside) {
                reportPyError(`SyntaxError: expected ':' at end of statement (Satır ${idx + 1})`);
                return;
            }
        }

        // Koşul ifadesinde tek '=' atama kontrolü
        if (prevContainerDepth === 0) {
            const condHeader = trimmed.match(/^(?:if|elif|while)\s+(.+?):/);
            if (condHeader && hasStandaloneEqInCondition(condHeader[1])) {
                reportPyError(`SyntaxError: Koşul ifadesinde atama operatörü ('=') kullanılamaz; karşılaştırma için '==' kullanın. (Satır ${idx + 1})`);
                return;
            }
        }

        if (prevContainerDepth > 0 || parseState.tripleQuote) continue;

        // Tanınabilir geçerli Python satır kuralları
        const isKnown = (
            /^print\s*\(/.test(trimmed) ||
            /^[a-zA-Z_][\w.\[\]'"]*(?:\s*,\s*[a-zA-Z_][\w.\[\]'"]*)*\s*(?:\+=|-=|\*=|\/=|\/\/=|%=|\*\*=|=)(?!=)/.test(trimmed) ||
            /^(if|elif|else|for|while|def|class|try|except|finally|with)\b.*:/.test(trimmed) ||
            /^(return|break|continue|pass|raise|del|yield|assert|global|nonlocal)\b/.test(trimmed) ||
            /^(import\s+|from\s+[\w.]+\s+import\s+)/.test(trimmed) ||
            /^@[a-zA-Z_]/.test(trimmed) ||
            /^("""|''')/.test(trimmed) ||
            /^super\s*\(\s*\)\./.test(trimmed) ||
            /^[a-zA-Z_][\w.\[\]'"]*\s*\(.*\)\.[a-zA-Z_]/.test(trimmed) ||
            /^[a-zA-Z_][\w.\[\]'"]*\s*\(/.test(trimmed)
        );

        if (!isKnown) {
            reportPyError(`SyntaxError: Geçersiz Python sözdizimi: '${trimmed}' (Satır ${idx + 1})`);
            return;
        }

        if (/^(if|elif|else|for|while|def|class|try|except|finally|with)\b.*:$/.test(trimmed)) {
            expectIndent = true;
            expectIndentLine = idx + 1;
        }
    }

    if (expectIndent) {
        reportPyError(`IndentationError: expected an indented block (Satır ${expectIndentLine})`);
        return;
    }

    if (parseState.tripleQuote) {
        reportPyError(`SyntaxError: Kapatılmamış üçlü tırnak (${parseState.tripleQuote})`);
        return;
    }
    if (parenDepth !== 0 || bracketDepth !== 0 || braceDepth !== 0) {
        reportPyError(`SyntaxError: Kapatılmamış parantez '(' / '[' / '{' (Satır ${firstUnclosedBracketLine > 0 ? firstUnclosedBracketLine : lines.length})`);
        return;
    }

    // 2. PYTHON YÜRÜTÜCÜ MOTORU (Özyinelemeli Blok, Fonksiyon, OOP, Try/Except ve Lambda Desteği)
    const outLines = [];

    function makePyFloat(num) {
        return { __pyFloat: true, value: Number(num) };
    }

    function unwrapNum(val) {
        if (val && typeof val === 'object' && val.__pyFloat) return val.value;
        if (val === true) return 1;
        if (val === false) return 0;
        return Number(val);
    }

    function unwrapRaw(val) {
        if (val && typeof val === 'object' && val.__pyFloat) return val.value;
        return val;
    }

    function pyError(type, message) {
        return { __pyError: true, type, message };
    }

    function createScope(parent = null, initialVars = null) {
        return { vars: initialVars ? { ...initialVars } : Object.create(null), parent, globalNames: new Set() };
    }

    function getVar(scope, name) {
        let cur = scope;
        while (cur) {
            if (Object.prototype.hasOwnProperty.call(cur.vars, name)) {
                return { found: true, value: cur.vars[name] };
            }
            cur = cur.parent;
        }
        return { found: false, value: undefined };
    }

    function setVar(scope, name, value) {
        if (scope.globalNames && scope.globalNames.has(name)) {
            vars.vars[name] = value;
            return;
        }
        scope.vars[name] = value;
    }

    const vars = createScope(null, {
        'kullanici': (typeof userName !== 'undefined' && userName) ? userName : 'Geliştirici',
        'kullanici_adi': (typeof userName !== 'undefined' && userName) ? userName : 'Geliştirici',
        'ogrenilen_diller': ['Python', 'HTML', 'C#', 'SQL', 'C++'],
        'diller': ['Python', 'HTML', 'C#', 'SQL', 'C++'],
        'ogrenci': { ad: 'Deniz', puan: 95 },
        'puan': 85,
        'yas': 20,
        'ehliyet': true,
        'sayi': 10,
        'True': true,
        'False': false,
        'None': null,
        '__fileStore__': {}
    });

    function splitArgsTopLevel(str, sep = ',') {
        const parts = [];
        let cur = '';
        let quote = null;
        let depth = 0;
        for (let k = 0; k < str.length; k++) {
            const c = str[k];
            if (quote) {
                cur += c;
                if (c === '\\' && k + 1 < str.length) {
                    cur += str[++k];
                } else if (c === quote) {
                    quote = null;
                }
                continue;
            }
            if (c === '"' || c === "'") quote = c;
            else if (c === '(' || c === '[' || c === '{') depth++;
            else if (c === ')' || c === ']' || c === '}') depth--;
            if (c === sep && depth === 0) {
                parts.push(cur.trim());
                cur = '';
            } else {
                cur += c;
            }
        }
        if (cur.trim()) parts.push(cur.trim());
        return parts;
    }

    function findTopLevelToken(expr, tokens, rightToLeft = false) {
        const matches = [];
        let quote = null;
        let depth = 0;
        for (let k = 0; k < expr.length; k++) {
            const c = expr[k];
            if (quote) {
                if (c === '\\' && k + 1 < expr.length) {
                    k++;
                    continue;
                }
                if (c === quote) quote = null;
                continue;
            }
            if (c === '"' || c === "'") {
                quote = c;
                continue;
            }
            if (c === '(' || c === '[' || c === '{') {
                depth++;
                continue;
            }
            if (c === ')' || c === ']' || c === '}') {
                depth--;
                continue;
            }
            if (depth !== 0) continue;

            for (const tok of tokens) {
                if (expr.slice(k, k + tok.length) !== tok) continue;
                if (/^[a-z]/i.test(tok.trim())) {
                    const prevCh = k > 0 ? expr[k - 1] : ' ';
                    const nextCh = k + tok.length < expr.length ? expr[k + tok.length] : ' ';
                    if (/[a-zA-Z0-9_]/.test(prevCh) || /[a-zA-Z0-9_]/.test(nextCh)) continue;
                }
                if ((tok === '+' || tok === '-') && tok.length === 1) {
                    const prevNonSpace = expr.slice(0, k).trim().slice(-1);
                    if (!prevNonSpace || '([{:+-*/%=<>!,'.includes(prevNonSpace)) continue;
                    const beforeSlice = expr.slice(0, k).trim();
                    if (/\b(return|and|or|not|in)$/.test(beforeSlice)) continue;
                }
                if (tok === '*' && (expr[k + 1] === '*' || expr[k - 1] === '*')) continue;
                if (tok === '/' && (expr[k + 1] === '/' || expr[k - 1] === '/')) continue;
                matches.push({ idx: k, token: tok });
                break;
            }
        }
        if (matches.length === 0) return null;
        return rightToLeft ? matches[matches.length - 1] : matches[0];
    }

    function hasEnclosingParens(expr) {
        if (!expr.startsWith('(') || !expr.endsWith(')')) return false;
        let quote = null;
        let depth = 0;
        for (let k = 0; k < expr.length; k++) {
            const c = expr[k];
            if (quote) {
                if (c === '\\') k++;
                else if (c === quote) quote = null;
                continue;
            }
            if (c === '"' || c === "'") quote = c;
            else if (c === '(' || c === '[' || c === '{') depth++;
            else if (c === ')' || c === ']' || c === '}') {
                depth--;
                if (depth === 0 && k < expr.length - 1) return false;
            }
        }
        return depth === 0;
    }

    function findClassMethod(cls, methodName, startFromBase = false, scope = vars) {
        let cur = cls;
        if (startFromBase && cur) {
            if (!cur.baseName) return null;
            const baseFound = getVar(scope, cur.baseName);
            cur = baseFound.found ? baseFound.value : null;
        }
        let guard = 0;
        while (cur && cur.__pyClass && guard < 20) {
            guard++;
            if (cur.methods && cur.methods[methodName]) {
                return { method: cur.methods[methodName], ownerClass: cur };
            }
            if (!cur.baseName) break;
            const parentFound = getVar(scope, cur.baseName);
            cur = parentFound.found ? parentFound.value : null;
        }
        return null;
    }

    function parseParamList(rawParams, defScope) {
        if (!rawParams || !rawParams.trim()) return [];
        return splitArgsTopLevel(rawParams).map(p => {
            if (p.startsWith('**')) return { name: p.slice(2).trim(), isKwargs: true };
            if (p.startsWith('*')) return { name: p.slice(1).trim(), isVarargs: true };
            const eqIdx = p.indexOf('=');
            if (eqIdx !== -1) {
                return {
                    name: p.slice(0, eqIdx).trim(),
                    hasDefault: true,
                    defaultVal: evalExpr(p.slice(eqIdx + 1).trim(), defScope)
                };
            }
            return { name: p.trim(), hasDefault: false };
        });
    }

    function invokeCallable(callable, argExprs, callScope, extraSelf = undefined, ownerClass = null) {
        if (typeof callable === 'function') {
            const evaled = argExprs.map(a => evalExpr(a, callScope));
            return callable(evaled);
        }
        if (callable && callable.__pyLambda) {
            const fnScope = createScope(callable.closure);
            const posArgs = argExprs.map(a => evalExpr(a, callScope));
            callable.params.forEach((p, idx) => {
                if (p.isVarargs) setVar(fnScope, p.name, posArgs.slice(idx));
                else if (idx < posArgs.length) setVar(fnScope, p.name, posArgs[idx]);
                else if (p.hasDefault) setVar(fnScope, p.name, p.defaultVal);
            });
            return evalExpr(callable.bodyExpr, fnScope);
        }
        if (callable && callable.__pyFunc) {
            const fnScope = createScope(callable.closure);
            const posArgs = [];
            const kwArgs = {};
            argExprs.forEach(rawArg => {
                const eqPos = findTopLevelToken(rawArg, ['=']);
                const isKw = eqPos && !['==', '!=', '<=', '>='].some(op => rawArg.slice(Math.max(0, eqPos.idx - 1), eqPos.idx + 2).includes(op));
                if (isKw) {
                    const kName = rawArg.slice(0, eqPos.idx).trim();
                    const kVal = evalExpr(rawArg.slice(eqPos.idx + 1).trim(), callScope);
                    kwArgs[kName] = kVal;
                } else {
                    posArgs.push(evalExpr(rawArg, callScope));
                }
            });

            if (extraSelf !== undefined) {
                posArgs.unshift(extraSelf);
            }
            if (ownerClass) {
                setVar(fnScope, '__currentClass__', ownerClass);
            }

            let posIdx = 0;
            for (const p of callable.params) {
                if (p.isVarargs) {
                    setVar(fnScope, p.name, posArgs.slice(posIdx));
                    posIdx = posArgs.length;
                } else if (p.isKwargs) {
                    setVar(fnScope, p.name, kwArgs);
                } else if (Object.prototype.hasOwnProperty.call(kwArgs, p.name)) {
                    setVar(fnScope, p.name, kwArgs[p.name]);
                } else if (posIdx < posArgs.length) {
                    setVar(fnScope, p.name, posArgs[posIdx++]);
                } else if (p.hasDefault) {
                    setVar(fnScope, p.name, p.defaultVal);
                }
            }

            const sig = execBlock(callable.body, fnScope, { inLoop: false, inFunc: true });
            if (sig && sig.type === 'return') return sig.value;
            return null;
        }
        if (callable && callable.__pyClass) {
            const inst = {
                __pyObj: true,
                __class: callable,
                ...(callable.classAttrs || {})
            };
            const initFound = findClassMethod(callable, '__init__', false, callScope);
            if (initFound) {
                invokeCallable(initFound.method, argExprs, callScope, inst, initFound.ownerClass);
            }
            return inst;
        }
        return null;
    }

    function findMatchingOpenDelim(str, openCh, closeCh) {
        if (!str || !str.endsWith(closeCh)) return -1;
        const stack = [];
        let quote = null;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (quote) {
                if (ch === '\\') { i++; continue; }
                if (ch === quote) quote = null;
                continue;
            }
            if (ch === "'" || ch === '"') { quote = ch; continue; }
            if (ch === openCh) stack.push(i);
            else if (ch === closeCh) {
                const openIdx = stack.pop();
                if (i === str.length - 1) return openIdx !== undefined ? openIdx : -1;
            }
        }
        return -1;
    }

    function findLastTopLevelDot(str) {
        let depth = 0;
        let quote = null;
        let lastDot = -1;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (quote) {
                if (ch === '\\') { i++; continue; }
                if (ch === quote) quote = null;
                continue;
            }
            if (ch === "'" || ch === '"') { quote = ch; continue; }
            if (ch === '(' || ch === '[' || ch === '{') depth++;
            else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);
            else if (ch === '.' && depth === 0) lastDot = i;
        }
        return lastDot;
    }

    function callBuiltinOrMethod(fnName, argExprs, scope) {
        const evaledArgs = () => argExprs.map(a => evalExpr(a, scope));

        if (fnName === 'input') return 'Deniz';
        if (fnName === 'int') {
            const val = unwrapRaw(evalExpr(argExprs[0] || '0', scope));
            if (typeof val === 'string') {
                const trimmedVal = val.trim();
                if (!/^[+-]?\d+$/.test(trimmedVal)) throw pyError('ValueError', `invalid literal for int() with base 10: '${val}'`);
                return parseInt(trimmedVal, 10);
            }
            const n = parseInt(unwrapNum(val), 10);
            return isNaN(n) ? 0 : n;
        }
        if (fnName === 'float') {
            const val = unwrapRaw(evalExpr(argExprs[0] || '0', scope));
            const n = parseFloat(val);
            if (isNaN(n)) throw pyError('ValueError', `could not convert string to float: '${val}'`);
            return makePyFloat(n);
        }
        if (fnName === 'str') return formatValueForPrint(evalExpr(argExprs[0] || "''", scope));
        if (fnName === 'bool') return isTruthy(evalExpr(argExprs[0] || 'False', scope));
        if (fnName === 'len') {
            const val = unwrapRaw(evalExpr(argExprs[0] || '[]', scope));
            if (Array.isArray(val) || typeof val === 'string') return val.length;
            if (val && typeof val === 'object') return Object.keys(val).filter(k => !k.startsWith('__')).length;
            return 0;
        }
        if (fnName === 'sum') {
            const val = evalExpr(argExprs[0] || '[]', scope);
            return Array.isArray(val) ? val.reduce((acc, x) => acc + unwrapNum(x || 0), 0) : 0;
        }
        if (fnName === 'min') {
            const args = evaledArgs();
            const arr = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
            return Math.min(...arr.map(unwrapNum));
        }
        if (fnName === 'max') {
            const args = evaledArgs();
            const arr = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
            return Math.max(...arr.map(unwrapNum));
        }
        if (fnName === 'abs') return Math.abs(unwrapNum(evalExpr(argExprs[0] || '0', scope)));
        if (fnName === 'round') {
            const [num, digits] = evaledArgs();
            const n = unwrapNum(num);
            if (digits === undefined) return Math.round(n);
            const f = Math.pow(10, unwrapNum(digits));
            return Math.round(n * f) / f;
        }
        if (fnName === 'range') {
            const args = evaledArgs().map(unwrapNum);
            const start = args.length > 1 ? args[0] : 0;
            const stop = args.length > 1 ? args[1] : (args[0] || 0);
            const step = args.length > 2 ? args[2] : 1;
            const items = [];
            if (step > 0) for (let k = start; k < stop && items.length < 500; k += step) items.push(k);
            else if (step < 0) for (let k = start; k > stop && items.length < 500; k += step) items.push(k);
            return items;
        }
        if (fnName === 'list') {
            if (argExprs.length === 0) return [];
            const val = evalExpr(argExprs[0], scope);
            if (Array.isArray(val)) return [...val];
            if (typeof val === 'string') return val.split('');
            return [];
        }
        if (fnName === 'set') {
            if (argExprs.length === 0) return [];
            const val = evalExpr(argExprs[0], scope);
            return Array.isArray(val) ? Array.from(new Set(val)) : [];
        }
        if (fnName === 'tuple') {
            if (argExprs.length === 0) return [];
            const val = evalExpr(argExprs[0], scope);
            return Array.isArray(val) ? [...val] : [];
        }
        if (fnName === 'sorted') {
            const val = evalExpr(argExprs[0] || '[]', scope);
            if (!Array.isArray(val)) return [];
            return [...val].sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))));
        }
        if (fnName === 'filter') {
            const fnObj = evalExpr(argExprs[0], scope);
            const iter = evalExpr(argExprs[1], scope);
            if (!Array.isArray(iter)) return [];
            return iter.filter(item => {
                const fnScope = createScope(fnObj && fnObj.closure ? fnObj.closure : scope);
                if (fnObj && fnObj.__pyLambda) {
                    if (fnObj.params[0]) setVar(fnScope, fnObj.params[0].name, item);
                    return isTruthy(evalExpr(fnObj.bodyExpr, fnScope));
                }
                if (fnObj && fnObj.__pyFunc) {
                    if (fnObj.params[0]) setVar(fnScope, fnObj.params[0].name, item);
                    const sig = execBlock(fnObj.body, fnScope, { inLoop: false, inFunc: true });
                    return isTruthy(sig && sig.type === 'return' ? sig.value : null);
                }
                return isTruthy(item);
            });
        }
        if (fnName === 'map') {
            const fnObj = evalExpr(argExprs[0], scope);
            const iter = evalExpr(argExprs[1], scope);
            if (!Array.isArray(iter)) return [];
            return iter.map(item => {
                const fnScope = createScope(fnObj && fnObj.closure ? fnObj.closure : scope);
                if (fnObj && fnObj.__pyLambda) {
                    if (fnObj.params[0]) setVar(fnScope, fnObj.params[0].name, item);
                    return evalExpr(fnObj.bodyExpr, fnScope);
                }
                if (fnObj && fnObj.__pyFunc) {
                    if (fnObj.params[0]) setVar(fnScope, fnObj.params[0].name, item);
                    const sig = execBlock(fnObj.body, fnScope, { inLoop: false, inFunc: true });
                    return sig && sig.type === 'return' ? sig.value : null;
                }
                return item;
            });
        }
        if (fnName === 'type') {
            const v = evalExpr(argExprs[0], scope);
            if (v === null) return "<class 'NoneType'>";
            if (typeof v === 'boolean') return "<class 'bool'>";
            if (v && v.__pyFloat) return "<class 'float'>";
            if (typeof v === 'number') return Number.isInteger(v) ? "<class 'int'>" : "<class 'float'>";
            if (typeof v === 'string') return "<class 'str'>";
            if (Array.isArray(v)) return "<class 'list'>";
            if (v && v.__pyObj) return `<class '${v.__class.name}'>`;
            return "<class 'dict'>";
        }
        if (fnName === 'open') {
            const fileName = String(evalExpr(argExprs[0] || "'file.txt'", scope));
            return {
                __pyFile: true,
                name: fileName,
                write(txt) { vars.vars.__fileStore__[fileName] = (vars.vars.__fileStore__[fileName] || '') + String(txt); },
                read() { return vars.vars.__fileStore__[fileName] || ''; }
            };
        }
        if (fnName === 'math.sqrt') return makePyFloat(Math.sqrt(unwrapNum(evalExpr(argExprs[0] || '0', scope))));
        if (fnName === 'math.floor') return Math.floor(unwrapNum(evalExpr(argExprs[0] || '0', scope)));
        if (fnName === 'math.ceil') return Math.ceil(unwrapNum(evalExpr(argExprs[0] || '0', scope)));
        if (fnName === 'math.pow') {
            const [a, b] = evaledArgs().map(unwrapNum);
            return makePyFloat(Math.pow(a, b));
        }
        if (fnName === 'math.fabs') return makePyFloat(Math.abs(unwrapNum(evalExpr(argExprs[0] || '0', scope))));

        // super().method(args...)
        const superMatch = fnName.match(/^super\s*\(\s*\)\.([a-zA-Z_]\w*)$/);
        if (superMatch) {
            const selfFound = getVar(scope, 'self');
            const curClsFound = getVar(scope, '__currentClass__');
            if (selfFound.found && curClsFound.found) {
                const baseMethod = findClassMethod(curClsFound.value, superMatch[1], true, scope);
                if (baseMethod) {
                    return invokeCallable(baseMethod.method, argExprs, scope, selfFound.value, baseMethod.ownerClass);
                }
            }
            return null;
        }

        // Kullanıcı fonksiyonu / sınıfı
        const fnLookup = getVar(scope, fnName);
        if (fnLookup.found && fnLookup.value) {
            return invokeCallable(fnLookup.value, argExprs, scope);
        }

        // Nesne metodu: obj.method(...) — zincirleme çağrılar desteklenir
        const dotIdx = findLastTopLevelDot(fnName);
        if (dotIdx > 0) {
            const targetExpr = fnName.slice(0, dotIdx).trim();
            const methodName = fnName.slice(dotIdx + 1).trim();
            const targetObj = evalExpr(targetExpr, scope);
            if (targetObj && targetObj.__pyObj) {
                const found = findClassMethod(targetObj.__class, methodName, false, scope);
                if (found) {
                    return invokeCallable(found.method, argExprs, scope, targetObj, found.ownerClass);
                }
            } else if (targetObj && targetObj.__pyFile) {
                const args = evaledArgs();
                if (methodName === 'write') { targetObj.write(args[0] ?? ''); return null; }
                if (methodName === 'read') return targetObj.read();
            } else if (Array.isArray(targetObj)) {
                const args = evaledArgs();
                if (methodName === 'append') { targetObj.push(args[0]); return null; }
                if (methodName === 'pop') return args.length ? targetObj.splice(unwrapNum(args[0]), 1)[0] : targetObj.pop();
                if (methodName === 'remove') {
                    const idx = targetObj.indexOf(args[0]);
                    if (idx !== -1) targetObj.splice(idx, 1);
                    return null;
                }
                if (methodName === 'clear') { targetObj.length = 0; return null; }
                if (methodName === 'reverse') { targetObj.reverse(); return null; }
                if (methodName === 'count') return targetObj.filter(x => unwrapRaw(x) === unwrapRaw(args[0])).length;
                if (methodName === 'index') {
                    const idx = targetObj.findIndex(x => unwrapRaw(x) === unwrapRaw(args[0]));
                    if (idx === -1) throw pyError('ValueError', `${args[0]} is not in list`);
                    return idx;
                }
                if (methodName === 'insert') { targetObj.splice(unwrapNum(args[0]), 0, args[1]); return null; }
                if (methodName === 'sort') {
                    targetObj.sort((a, b) => (typeof unwrapRaw(a) === 'number' && typeof unwrapRaw(b) === 'number')
                        ? unwrapNum(a) - unwrapNum(b)
                        : String(unwrapRaw(a)).localeCompare(String(unwrapRaw(b))));
                    return null;
                }
            } else if (typeof targetObj === 'string') {
                const args = evaledArgs();
                if (methodName === 'upper') return targetObj.toUpperCase();
                if (methodName === 'lower') return targetObj.toLowerCase();
                if (methodName === 'strip') return targetObj.trim();
                if (methodName === 'title') return targetObj.replace(/\S+/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
                if (methodName === 'capitalize') return targetObj.length ? targetObj.charAt(0).toUpperCase() + targetObj.slice(1).toLowerCase() : '';
                if (methodName === 'startswith') return targetObj.startsWith(String(args[0] ?? ''));
                if (methodName === 'endswith') return targetObj.endsWith(String(args[0] ?? ''));
                if (methodName === 'isdigit') return /^\d+$/.test(targetObj);
                if (methodName === 'split') return targetObj.split(args[0] ?? ' ');
                if (methodName === 'replace') return targetObj.split(args[0] ?? '').join(args[1] ?? '');
                if (methodName === 'join' && Array.isArray(args[0])) return args[0].map(formatValueForPrint).join(targetObj);
            } else if (targetObj && typeof targetObj === 'object') {
                const args = evaledArgs();
                if (methodName === 'keys') return Object.keys(targetObj).filter(k => !k.startsWith('__'));
                if (methodName === 'values') return Object.keys(targetObj).filter(k => !k.startsWith('__')).map(k => targetObj[k]);
                if (methodName === 'items') return Object.keys(targetObj).filter(k => !k.startsWith('__')).map(k => [k, targetObj[k]]);
                if (methodName === 'get') return targetObj[args[0]] !== undefined ? targetObj[args[0]] : (args[1] ?? null);
            }
            throw pyError('AttributeError', `object has no attribute '${methodName}'`);
        }
        if (!/^[a-zA-Z_]\w*$/.test(fnName)) {
            const dynCallable = evalExpr(fnName, scope);
            if (dynCallable && (dynCallable.__pyFunc || dynCallable.__pyLambda || dynCallable.__pyClass)) {
                return invokeCallable(dynCallable, argExprs, scope);
            }
            throw pyError('TypeError', `'${typeof dynCallable}' object is not callable`);
        }
        throw pyError('NameError', `name '${fnName}' is not defined`);
    }

    function isTruthy(val) {
        const raw = unwrapRaw(val);
        if (Array.isArray(raw)) return raw.length > 0;
        if (raw && typeof raw === 'object' && !raw.__pyObj) return Object.keys(raw).length > 0;
        return Boolean(raw);
    }

    function evalExpr(expr, scope) {
        expr = (expr || '').trim();
        const sc = scope || vars;
        if (!expr) return '';

        // lambda parametreler: ifade
        const lambdaMatch = expr.match(/^lambda\s+([^:]+):([\s\S]+)$/);
        if (lambdaMatch) {
            return {
                __pyLambda: true,
                params: parseParamList(lambdaMatch[1], sc),
                bodyExpr: lambdaMatch[2].trim(),
                closure: sc
            };
        }

        // En dıştaki parantez çifti (demet değilse aç)
        if (hasEnclosingParens(expr)) {
            const inner = expr.slice(1, -1).trim();
            const topParts = splitArgsTopLevel(inner);
            if (topParts.length <= 1) {
                return evalExpr(inner, sc);
            }
            return topParts.map(el => evalExpr(el, sc));
        }

        // Mantıksal operatörler: or -> and -> not
        const orTok = findTopLevelToken(expr, ['or']);
        if (orTok) {
            const left = evalExpr(expr.slice(0, orTok.idx), sc);
            return isTruthy(left) ? left : evalExpr(expr.slice(orTok.idx + 2), sc);
        }
        const andTok = findTopLevelToken(expr, ['and']);
        if (andTok) {
            const left = evalExpr(expr.slice(0, andTok.idx), sc);
            return !isTruthy(left) ? left : evalExpr(expr.slice(andTok.idx + 3), sc);
        }
        if (/^not\s+/.test(expr)) {
            return !isTruthy(evalExpr(expr.slice(4), sc));
        }

        // Karşılaştırma operatörleri
        const cmpTok = findTopLevelToken(expr, ['not in', 'in', '==', '!=', '<=', '>=', '<', '>']);
        if (cmpTok) {
            const left = unwrapRaw(evalExpr(expr.slice(0, cmpTok.idx), sc));
            const right = unwrapRaw(evalExpr(expr.slice(cmpTok.idx + cmpTok.token.length), sc));
            switch (cmpTok.token) {
                case '==': return left == right;
                case '!=': return left != right;
                case '<': return Number(left) < Number(right);
                case '<=': return Number(left) <= Number(right);
                case '>': return Number(left) > Number(right);
                case '>=': return Number(left) >= Number(right);
                case 'in':
                    if (Array.isArray(right)) return right.includes(left);
                    if (typeof right === 'string') return right.includes(String(left));
                    if (right && typeof right === 'object') return Object.prototype.hasOwnProperty.call(right, String(left));
                    return false;
                case 'not in':
                    if (Array.isArray(right)) return !right.includes(left);
                    if (typeof right === 'string') return !right.includes(String(left));
                    if (right && typeof right === 'object') return !Object.prototype.hasOwnProperty.call(right, String(left));
                    return true;
            }
        }

        // Toplama & Çıkarma (+, -)
        const addTok = findTopLevelToken(expr, ['+', '-'], true);
        if (addTok) {
            const rawL = evalExpr(expr.slice(0, addTok.idx), sc);
            const rawR = evalExpr(expr.slice(addTok.idx + 1), sc);
            if (addTok.token === '+') {
                const uL = unwrapRaw(rawL);
                const uR = unwrapRaw(rawR);
                if (typeof uL === 'string' && typeof uR === 'string') return uL + uR;
                if (typeof uL === 'string' || typeof uR === 'string') {
                    const typeOf = (v) => v === null ? 'NoneType' : typeof v === 'boolean' ? 'bool' : typeof v === 'number' ? (Number.isInteger(v) ? 'int' : 'float') : Array.isArray(v) ? 'list' : typeof v;
                    if (typeof uL === 'string') throw pyError('TypeError', `can only concatenate str (not "${typeOf(uR)}") to str`);
                    throw pyError('TypeError', `unsupported operand type(s) for +: '${typeOf(uL)}' and 'str'`);
                }
                if (Array.isArray(uL) && Array.isArray(uR)) return [...uL, ...uR];
                const sum = unwrapNum(rawL) + unwrapNum(rawR);
                return (rawL?.__pyFloat || rawR?.__pyFloat) ? makePyFloat(sum) : sum;
            }
            const diff = unwrapNum(rawL) - unwrapNum(rawR);
            return (rawL?.__pyFloat || rawR?.__pyFloat) ? makePyFloat(diff) : diff;
        }

        // Çarpma, Bölme, Taban Bölme, Mod (*, //, /, %)
        const mulTok = findTopLevelToken(expr, ['//', '*', '/', '%'], true);
        if (mulTok) {
            const rawL = evalExpr(expr.slice(0, mulTok.idx), sc);
            const rawR = evalExpr(expr.slice(mulTok.idx + mulTok.token.length), sc);
            const v1 = unwrapNum(rawL);
            const v2 = unwrapNum(rawR);
            if (mulTok.token === '*') {
                if (typeof unwrapRaw(rawL) === 'string' && Number.isInteger(v2)) {
                    return unwrapRaw(rawL).repeat(Math.max(0, v2));
                }
                const prod = v1 * v2;
                return (rawL?.__pyFloat || rawR?.__pyFloat) ? makePyFloat(prod) : prod;
            }
            if (v2 === 0) throw pyError('ZeroDivisionError', 'division by zero');
            if (mulTok.token === '/') return makePyFloat(v1 / v2);
            if (mulTok.token === '//') return Math.floor(v1 / v2);
            if (mulTok.token === '%') return ((v1 % v2) + v2) % v2;
        }

        // Üs alma (**)
        const powTok = findTopLevelToken(expr, ['**']);
        if (powTok) {
            const v1 = unwrapNum(evalExpr(expr.slice(0, powTok.idx), sc));
            const v2 = unwrapNum(evalExpr(expr.slice(powTok.idx + 2), sc));
            return Math.pow(v1, v2);
        }

        // Tekil eksi/artı işareti (-x, +x)
        if (expr.startsWith('-') && expr.length > 1) {
            const val = evalExpr(expr.slice(1), sc);
            return val?.__pyFloat ? makePyFloat(-val.value) : -unwrapNum(val);
        }
        if (expr.startsWith('+') && expr.length > 1) {
            return evalExpr(expr.slice(1), sc);
        }

        // Sabitler
        if (expr === 'True') return true;
        if (expr === 'False') return false;
        if (expr === 'None') return null;
        if (expr === 'math.pi') return makePyFloat(Math.PI);

        const foundVar = getVar(sc, expr);
        if (foundVar.found) return foundVar.value;

        if ((expr.startsWith('f"') && expr.endsWith('"')) || (expr.startsWith("f'") && expr.endsWith("'"))) {
            return formatFString(expr, sc);
        }
        if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
            return expr.slice(1, -1);
        }
        if (!isNaN(Number(expr))) return Number(expr);

        // Liste üreteci (List Comprehension) veya Liste sabiti
        if (expr.startsWith('[') && expr.endsWith(']') && findMatchingOpenDelim(expr, '[', ']') === 0) {
            const inner = expr.slice(1, -1).trim();
            if (!inner) return [];
            const compMatch = inner.match(/^(.+?)\s+for\s+([a-zA-Z_]\w*)\s+in\s+(.+?)(?:\s+if\s+([\s\S]+))?$/);
            if (compMatch) {
                const iterVal = evalExpr(compMatch[3].trim(), sc);
                const iterArr = Array.isArray(iterVal) ? iterVal : (typeof iterVal === 'string' ? iterVal.split('') : []);
                const res = [];
                const compScope = createScope(sc);
                for (const el of iterArr) {
                    setVar(compScope, compMatch[2], el);
                    if (compMatch[4] && !isTruthy(evalExpr(compMatch[4].trim(), compScope))) continue;
                    res.push(evalExpr(compMatch[1].trim(), compScope));
                }
                return res;
            }
            return splitArgsTopLevel(inner).map(el => evalExpr(el, sc));
        }
        if (expr.startsWith('{') && expr.endsWith('}') && findMatchingOpenDelim(expr, '{', '}') === 0) {
            const inner = expr.slice(1, -1).trim();
            if (!inner) return {};
            const items = splitArgsTopLevel(inner);
            if (items.some(it => it.includes(':'))) {
                const dict = {};
                items.forEach(it => {
                    const cIdx = it.indexOf(':');
                    if (cIdx !== -1) {
                        const k = String(unwrapRaw(evalExpr(it.slice(0, cIdx), sc)));
                        dict[k] = evalExpr(it.slice(cIdx + 1), sc);
                    }
                });
                return dict;
            }
            return Array.from(new Set(items.map(el => unwrapRaw(evalExpr(el, sc)))));
        }

        // Fonksiyon veya Zincirleme Metot Çağrısı: callable(args...)
        if (expr.endsWith(')')) {
            const openParenIdx = findMatchingOpenDelim(expr, '(', ')');
            if (openParenIdx > 0) {
                const calleeExpr = expr.slice(0, openParenIdx).trim();
                const innerArgs = expr.slice(openParenIdx + 1, -1).trim();
                const argList = innerArgs ? splitArgsTopLevel(innerArgs) : [];
                return callBuiltinOrMethod(calleeExpr, argList, sc);
            }
        }

        // İndeks / Anahtar / Zincirleme Dilimleme erişimi: obj[idx] veya obj[start:end]
        if (expr.endsWith(']')) {
            const openBrackIdx = findMatchingOpenDelim(expr, '[', ']');
            if (openBrackIdx > 0) {
                const obj = evalExpr(expr.slice(0, openBrackIdx).trim(), sc);
                const sliceExpr = expr.slice(openBrackIdx + 1, -1).trim();
                if (sliceExpr.includes(':') && (Array.isArray(obj) || typeof obj === 'string')) {
                    const sParts = sliceExpr.split(':');
                    const startIdx = sParts[0].trim() ? unwrapNum(evalExpr(sParts[0], sc)) : 0;
                    const endIdx = sParts[1] && sParts[1].trim() ? unwrapNum(evalExpr(sParts[1], sc)) : obj.length;
                    return obj.slice(startIdx, endIdx);
                }
                const rawKey = unwrapRaw(evalExpr(sliceExpr, sc));
                if (Array.isArray(obj) || typeof obj === 'string') {
                    let idx = Number(rawKey);
                    if (idx < 0) idx = obj.length + idx;
                    if (obj[idx] !== undefined) return obj[idx];
                    throw pyError('IndexError', 'sequence index out of range');
                } else if (obj && typeof obj === 'object') {
                    if (obj[rawKey] !== undefined) return obj[rawKey];
                    throw pyError('KeyError', `'${rawKey}'`);
                }
            }
        }

        // Nesne niteliği erişimi: obj.attr veya zincirleme expr.attr (ör. self.sahip, Kullanici('Ada','Dev').ad)
        const lastDot = findLastTopLevelDot(expr);
        if (lastDot > 0) {
            const objExpr = expr.slice(0, lastDot).trim();
            const attrName = expr.slice(lastDot + 1).trim();
            if (/^[a-zA-Z_]\w*$/.test(attrName)) {
                const targetObj = evalExpr(objExpr, sc);
                if (targetObj && typeof targetObj === 'object') {
                    if (Object.prototype.hasOwnProperty.call(targetObj, attrName)) {
                        return targetObj[attrName];
                    }
                    if (targetObj.__pyObj && targetObj.__class && targetObj.__class.classAttrs &&
                        Object.prototype.hasOwnProperty.call(targetObj.__class.classAttrs, attrName)) {
                        return targetObj.__class.classAttrs[attrName];
                    }
                    const clsName = targetObj.__class ? targetObj.__class.name : typeof targetObj;
                    throw pyError('AttributeError', `'${clsName}' object has no attribute '${attrName}'`);
                }
                throw pyError('AttributeError', `'${typeof targetObj}' object has no attribute '${attrName}'`);
            }
        }

        if (/^[a-zA-Z_]\w*$/.test(expr)) {
            throw pyError('NameError', `name '${expr}' is not defined`);
        }
        throw pyError('SyntaxError', `invalid syntax: '${expr}'`);
    }

    function evalCondition(cond, scope) {
        return isTruthy(evalExpr(cond, scope));
    }

    function formatFString(raw, scope) {
        const content = raw.slice(2, -1);
        return content.replace(/\{([^}]+)\}/g, (_, exp) => {
            const clean = exp.trim();
            const sc = scope || vars;
            return formatValueForPrint(evalExpr(clean, sc));
        });
    }

    function formatValueForPrint(val) {
        if (val && typeof val === 'object' && val.__pyFloat) {
            const n = val.value;
            return Number.isInteger(n) ? n.toFixed(1) : String(n);
        }
        if (Array.isArray(val)) {
            return '[' + val.map(v => typeof v === 'string' ? `'${v}'` : formatValueForPrint(v)).join(', ') + ']';
        }
        if (val === true) return 'True';
        if (val === false) return 'False';
        if (val === null) return 'None';
        if (typeof val === 'object') {
            const cleanObj = {};
            Object.keys(val).forEach(k => { if (!k.startsWith('__')) cleanObj[k] = unwrapRaw(val[k]); });
            return JSON.stringify(cleanObj);
        }
        return String(val);
    }

    function evalPrintArgs(rawArg, scope) {
        rawArg = rawArg.trim();
        if (!rawArg) return '';
        const parts = splitArgsTopLevel(rawArg);
        return parts.map(p => formatValueForPrint(evalExpr(p, scope))).join(' ');
    }

    function assignTarget(lhs, rhsVal, scope) {
        const trimmedLhs = lhs.trim();
        // self.attr = ... veya obj.attr = ...
        const attrMatch = trimmedLhs.match(/^([a-zA-Z_]\w*)\.([a-zA-Z_]\w*)$/);
        if (attrMatch) {
            const targetFound = getVar(scope, attrMatch[1]);
            if (targetFound.found && targetFound.value && typeof targetFound.value === 'object') {
                targetFound.value[attrMatch[2]] = rhsVal;
            }
            return;
        }
        // arr[idx] = ...
        const idxMatch = trimmedLhs.match(/^([a-zA-Z_]\w*)\[(.+)\]$/);
        if (idxMatch) {
            const targetFound = getVar(scope, idxMatch[1]);
            if (targetFound.found && targetFound.value && typeof targetFound.value === 'object') {
                const key = unwrapRaw(evalExpr(idxMatch[2], scope));
                targetFound.value[key] = rhsVal;
            }
            return;
        }
        setVar(scope, trimmedLhs, rhsVal);
    }

    function readTarget(lhs, scope) {
        const trimmedLhs = lhs.trim();
        const attrMatch = trimmedLhs.match(/^([a-zA-Z_]\w*)\.([a-zA-Z_]\w*)$/);
        if (attrMatch) {
            const targetFound = getVar(scope, attrMatch[1]);
            if (targetFound.found && targetFound.value && typeof targetFound.value === 'object') {
                return targetFound.value[attrMatch[2]];
            }
            return 0;
        }
        const found = getVar(scope, trimmedLhs);
        return found.found ? found.value : 0;
    }

    function execSimpleStatement(stmt, scope, ctx = { inLoop: false, inFunc: false }) {
        const sc = scope || vars;
        stmt = (stmt || '').trim();
        if (!stmt) return null;
        if (stmt === 'break') {
            if (!ctx.inLoop) throw pyError('SyntaxError', "'break' outside loop");
            return { type: 'break' };
        }
        if (stmt === 'continue') {
            if (!ctx.inLoop) throw pyError('SyntaxError', "'continue' not properly in loop");
            return { type: 'continue' };
        }
        if (stmt === 'pass' || /^import\s+/.test(stmt) || /^from\s+/.test(stmt)) return null;

        if (/^global\s+/.test(stmt)) {
            stmt.slice(7).split(',').map(s => s.trim()).filter(Boolean).forEach(nm => {
                if (sc.globalNames) sc.globalNames.add(nm);
            });
            return null;
        }

        const raiseMatch = stmt.match(/^raise\s+([a-zA-Z_]\w*)(?:\s*\(([\s\S]*)\))?$/);
        if (raiseMatch) {
            const msgArg = raiseMatch[2] ? String(unwrapRaw(evalExpr(raiseMatch[2], sc))) : '';
            throw pyError(raiseMatch[1], msgArg);
        }

        if (stmt === 'return') {
            if (!ctx.inFunc) throw pyError('SyntaxError', "'return' outside function");
            return { type: 'return', value: null };
        }
        if (/^return\s+/.test(stmt)) {
            if (!ctx.inFunc) throw pyError('SyntaxError', "'return' outside function");
            return { type: 'return', value: evalExpr(stmt.slice(7), sc) };
        }

        const printMatch = stmt.match(/^print\s*\(([\s\S]*)\)$/);
        if (printMatch) {
            outLines.push(evalPrintArgs(printMatch[1], sc));
            return null;
        }

        const compMatch = stmt.match(/^([a-zA-Z_][\w.]*)\s*(\*\*=|\/\/=|\+=|-=|\*=|\/=|%=)\s*(.+)$/);
        if (compMatch) {
            const lhs = compMatch[1];
            const op = compMatch[2];
            const rawRhs = evalExpr(compMatch[3], sc);
            const curRaw = readTarget(lhs, sc);
            if (op === '+=' && typeof unwrapRaw(curRaw) === 'string') {
                if (typeof unwrapRaw(rawRhs) !== 'string') {
                    throw pyError('TypeError', 'can only concatenate str to str');
                }
                assignTarget(lhs, unwrapRaw(curRaw) + unwrapRaw(rawRhs), sc);
                return null;
            }
            const cur = unwrapNum(curRaw);
            const rhs = unwrapNum(rawRhs);
            if (!isNaN(rhs)) {
                let next = cur;
                if (op === '+=') next = cur + rhs;
                else if (op === '-=') next = cur - rhs;
                else if (op === '*=') next = cur * rhs;
                else if (op === '/=') {
                    if (rhs === 0) throw pyError('ZeroDivisionError', 'division by zero');
                    next = makePyFloat(cur / rhs);
                } else if (op === '//=') {
                    if (rhs === 0) throw pyError('ZeroDivisionError', 'integer division or modulo by zero');
                    next = Math.floor(cur / rhs);
                } else if (op === '%=') {
                    if (rhs === 0) throw pyError('ZeroDivisionError', 'integer modulo by zero');
                    next = cur % rhs;
                } else if (op === '**=') {
                    next = Math.pow(cur, rhs);
                }
                assignTarget(lhs, next, sc);
            }
            return null;
        }

        const assignEq = findTopLevelToken(stmt, ['=']);
        if (assignEq && !/^(if|elif|else|for|while|def|class)\b/.test(stmt) &&
            !['==', '!=', '<=', '>='].some(op => stmt.slice(Math.max(0, assignEq.idx - 1), assignEq.idx + 2).includes(op))) {
            const lhsStr = stmt.slice(0, assignEq.idx).trim();
            const rhsStr = stmt.slice(assignEq.idx + 1).trim();
            const rhsVal = evalExpr(rhsStr, sc);
            const lhsTargets = splitArgsTopLevel(lhsStr);
            if (lhsTargets.length > 1 && Array.isArray(rhsVal)) {
                lhsTargets.forEach((t, idx) => assignTarget(t, rhsVal[idx], sc));
            } else {
                assignTarget(lhsStr, rhsVal, sc);
            }
            return null;
        }

        // Bağımsız ifade / metot / fonksiyon çağrısı (ör. h.para_yatir(200), k.uc(), diller.append('C#'))
        evalExpr(stmt, sc);
        return null;
    }

    function getIndent(rawLine) {
        const m = rawLine.match(/^(\s*)/);
        return m ? m[1].replace(/\t/g, '    ').length : 0;
    }

    function collectBlockItems(itemsList, startIdx, parentIndent) {
        const block = [];
        let k = startIdx;
        while (k < itemsList.length) {
            const it = itemsList[k];
            if (!it.clean) { k++; continue; }
            if (it.indent <= parentIndent) break;
            block.push(it);
            k++;
        }
        return { block, nextIdx: k };
    }

    function makeInlineBodyItems(inlineCode, baseIndent) {
        return splitArgsTopLevel(inlineCode, ';').map(s => ({
            raw: s,
            clean: s.trim(),
            indent: baseIndent + 4
        })).filter(it => it.clean);
    }

    function parseClassBody(classBlock, classScope, baseName = null, clsName = 'Class') {
        const clsObj = {
            __pyClass: true,
            name: clsName,
            baseName,
            classAttrs: {},
            methods: {}
        };
        let k = 0;
        while (k < classBlock.length) {
            const item = classBlock[k];
            const st = item.clean;
            if (!st) { k++; continue; }

            const inlineDef = st.match(/^def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*:\s*(.+)$/);
            if (inlineDef) {
                clsObj.methods[inlineDef[1]] = {
                    __pyFunc: true,
                    name: inlineDef[1],
                    params: parseParamList(inlineDef[2], classScope),
                    body: makeInlineBodyItems(inlineDef[3], item.indent),
                    closure: classScope
                };
                k++;
                continue;
            }

            const defMatch = st.match(/^def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*:$/);
            if (defMatch) {
                const { block: mBody, nextIdx } = collectBlockItems(classBlock, k + 1, item.indent);
                clsObj.methods[defMatch[1]] = {
                    __pyFunc: true,
                    name: defMatch[1],
                    params: parseParamList(defMatch[2], classScope),
                    body: mBody,
                    closure: classScope
                };
                k = nextIdx;
                continue;
            }

            const eqPos = findTopLevelToken(st, ['=']);
            if (eqPos) {
                const attrName = st.slice(0, eqPos.idx).trim();
                clsObj.classAttrs[attrName] = evalExpr(st.slice(eqPos.idx + 1).trim(), classScope);
            }
            k++;
        }
        return clsObj;
    }

    function execBlock(blockItems, scope, ctx = { inLoop: false, inFunc: false }) {
        let idx = 0;
        while (idx < blockItems.length) {
            const item = blockItems[idx];
            const st = item.clean;
            if (!st) { idx++; continue; }
            const curIndent = item.indent;

            // class Tanımı: class Ad[(Taban)]:
            const classMatch = st.match(/^class\s+([a-zA-Z_]\w*)(?:\s*\(\s*([a-zA-Z_]\w*)?\s*\))?\s*:$/);
            if (classMatch) {
                const { block: cBody, nextIdx } = collectBlockItems(blockItems, idx + 1, curIndent);
                const clsObj = parseClassBody(cBody, scope, classMatch[2] || null, classMatch[1]);
                setVar(scope, classMatch[1], clsObj);
                idx = nextIdx;
                continue;
            }

            // def Fonksiyon Tanımı (tek satır veya çok satırlı blok)
            const inlineDef = st.match(/^def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*:\s*(.+)$/);
            if (inlineDef) {
                setVar(scope, inlineDef[1], {
                    __pyFunc: true,
                    name: inlineDef[1],
                    params: parseParamList(inlineDef[2], scope),
                    body: makeInlineBodyItems(inlineDef[3], curIndent),
                    closure: scope
                });
                idx++;
                continue;
            }
            const defMatch = st.match(/^def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*:$/);
            if (defMatch) {
                const { block: fBody, nextIdx } = collectBlockItems(blockItems, idx + 1, curIndent);
                setVar(scope, defMatch[1], {
                    __pyFunc: true,
                    name: defMatch[1],
                    params: parseParamList(defMatch[2], scope),
                    body: fBody,
                    closure: scope
                });
                idx = nextIdx;
                continue;
            }

            // try / except / finally
            if (/^try\s*:$/.test(st)) {
                const tryBlock = collectBlockItems(blockItems, idx + 1, curIndent);
                let k = tryBlock.nextIdx;
                const exceptClauses = [];
                let finallyBlock = null;

                while (k < blockItems.length) {
                    const nextIt = blockItems[k];
                    if (!nextIt.clean) { k++; continue; }
                    if (nextIt.indent !== curIndent) break;
                    const exM = nextIt.clean.match(/^except(?:\s+([a-zA-Z_]\w*)(?:\s+as\s+([a-zA-Z_]\w*))?)?\s*:$/);
                    const finM = /^finally\s*:$/.test(nextIt.clean);
                    if (exM) {
                        const b = collectBlockItems(blockItems, k + 1, curIndent);
                        exceptClauses.push({ errType: exM[1] || null, alias: exM[2] || null, body: b.block });
                        k = b.nextIdx;
                    } else if (finM) {
                        const b = collectBlockItems(blockItems, k + 1, curIndent);
                        finallyBlock = b.block;
                        k = b.nextIdx;
                        break;
                    } else {
                        break;
                    }
                }

                let sig = null;
                let caughtError = null;
                try {
                    sig = execBlock(tryBlock.block, scope, ctx);
                } catch (err) {
                    if (err && err.__pyError) caughtError = err;
                    else caughtError = pyError('Exception', String(err && err.message ? err.message : err));
                }

                if (caughtError) {
                    let handled = false;
                    for (const ex of exceptClauses) {
                        if (!ex.errType || ex.errType === 'Exception' || ex.errType === caughtError.type) {
                            if (ex.alias) setVar(scope, ex.alias, caughtError.message);
                            sig = execBlock(ex.body, scope, ctx);
                            handled = true;
                            break;
                        }
                    }
                    if (!handled) {
                        if (finallyBlock) execBlock(finallyBlock, scope, ctx);
                        throw caughtError;
                    }
                }

                if (finallyBlock) {
                    const finSig = execBlock(finallyBlock, scope, ctx);
                    if (finSig) sig = finSig;
                }
                if (sig) return sig;
                idx = k;
                continue;
            }

            // with open(...) as f:
            const withMatch = st.match(/^with\s+(.+?)(?:\s+as\s+([a-zA-Z_]\w*))?\s*:$/);
            if (withMatch) {
                const resVal = evalExpr(withMatch[1], scope);
                if (withMatch[2]) setVar(scope, withMatch[2], resVal);
                const wBlock = collectBlockItems(blockItems, idx + 1, curIndent);
                const sig = execBlock(wBlock.block, scope, ctx);
                if (sig) return sig;
                idx = wBlock.nextIdx;
                continue;
            }

            // for var in iterable:
            const forMatch = st.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+(.+):$/);
            if (forMatch) {
                const loopVar = forMatch[1];
                const evaluated = evalExpr(forMatch[2].trim(), scope);
                const items = Array.isArray(evaluated)
                    ? evaluated
                    : (typeof evaluated === 'string' ? evaluated.split('') : []);
                const { block: fBody, nextIdx } = collectBlockItems(blockItems, idx + 1, curIndent);
                const loopCtx = { ...ctx, inLoop: true };

                for (const itemVal of items) {
                    setVar(scope, loopVar, itemVal);
                    const sig = execBlock(fBody, scope, loopCtx);
                    if (sig) {
                        if (sig.type === 'break') break;
                        if (sig.type === 'continue') continue;
                        if (sig.type === 'return') return sig;
                    }
                }
                idx = nextIdx;
                continue;
            }

            // while koşul:
            const whileMatch = st.match(/^while\s+(.+):$/);
            if (whileMatch) {
                const { block: wBody, nextIdx } = collectBlockItems(blockItems, idx + 1, curIndent);
                const loopCtx = { ...ctx, inLoop: true };
                let guard = 0;
                while (evalCondition(whileMatch[1], scope) && guard < 500) {
                    guard++;
                    const sig = execBlock(wBody, scope, loopCtx);
                    if (sig) {
                        if (sig.type === 'break') break;
                        if (sig.type === 'continue') continue;
                        if (sig.type === 'return') return sig;
                    }
                }
                idx = nextIdx;
                continue;
            }

            // Çok satırlı if / elif / else
            const ifMatch = st.match(/^if\s+(.+):$/);
            if (ifMatch) {
                let matched = evalCondition(ifMatch[1], scope);
                const firstBlock = collectBlockItems(blockItems, idx + 1, curIndent);
                let sig = null;
                if (matched) sig = execBlock(firstBlock.block, scope, ctx);

                let k = firstBlock.nextIdx;
                while (k < blockItems.length) {
                    const nextIt = blockItems[k];
                    if (!nextIt.clean) { k++; continue; }
                    if (nextIt.indent !== curIndent) break;
                    const elifM = nextIt.clean.match(/^elif\s+(.+):$/);
                    const elseM = /^else\s*:$/.test(nextIt.clean);
                    if (elifM) {
                        const b = collectBlockItems(blockItems, k + 1, curIndent);
                        if (!matched && evalCondition(elifM[1], scope)) {
                            matched = true;
                            sig = execBlock(b.block, scope, ctx);
                        }
                        k = b.nextIdx;
                    } else if (elseM) {
                        const b = collectBlockItems(blockItems, k + 1, curIndent);
                        if (!matched) {
                            matched = true;
                            sig = execBlock(b.block, scope, ctx);
                        }
                        k = b.nextIdx;
                        break;
                    } else {
                        break;
                    }
                }
                if (sig) return sig;
                idx = k;
                continue;
            }

            // Tek satırlı if
            const inlineIf = st.match(/^if\s+(.+?)\s*:\s*(.+)$/);
            if (inlineIf) {
                if (evalCondition(inlineIf[1], scope)) {
                    for (const sub of splitArgsTopLevel(inlineIf[2], ';')) {
                        const sig = execSimpleStatement(sub, scope, ctx);
                        if (sig) return sig;
                    }
                }
                idx++;
                continue;
            }

            // Tek satır veya ';' ile ayrılmış ifadeler
            for (const sub of splitArgsTopLevel(st, ';')) {
                const sig = execSimpleStatement(sub, scope, ctx);
                if (sig) return sig;
            }
            idx++;
        }
        return null;
    }

    const rootItems = [];
    let pendingRaw = null;
    let pendingClean = null;
    let pendingIndent = 0;
    let contDepth = 0;
    const rootScanState = { tripleQuote: null, singleQuote: null };

    for (let idx = 0; idx < lines.length; idx++) {
        const raw = lines[idx];
        const info = analyzePyLine(raw, rootScanState);
        const clean = info.codePart;
        if (contDepth === 0) {
            if (!clean) continue;
            pendingRaw = raw;
            pendingClean = clean;
            pendingIndent = getIndent(raw);
            contDepth = info.parenDelta + info.bracketDelta + info.braceDelta;
            if (contDepth <= 0) {
                rootItems.push({ raw: pendingRaw, clean: pendingClean, indent: pendingIndent });
                pendingRaw = null;
                pendingClean = null;
                contDepth = 0;
            }
        } else {
            pendingRaw += '\n' + raw;
            if (clean) pendingClean += ' ' + clean;
            contDepth += info.parenDelta + info.bracketDelta + info.braceDelta;
            if (contDepth <= 0) {
                rootItems.push({ raw: pendingRaw, clean: pendingClean, indent: pendingIndent });
                pendingRaw = null;
                pendingClean = null;
                contDepth = 0;
            }
        }
    }

    try {
        execBlock(rootItems, vars);
    } catch (err) {
        if (err && err.__pyError) {
            reportPyError(`${err.type}: ${err.message}`);
            return;
        }
        reportPyError(`RuntimeError: ${err && err.message ? err.message : err}`);
        return;
    }

    if (outLines.length > 0) {
        outLines.forEach(lineText => {
            outputConsole.innerHTML += `<div class="term-line term-out" style="color:#e2e8f0; white-space:pre-wrap; margin-bottom:3px;">${escapeHtml(lineText)}</div>`;
        });
        window.lastRunCodeState = { lang: 'python', hasError: false, error: null, output: outLines.join('\n') };
    } else {
        outputConsole.innerHTML += `
            <div class="term-line term-success" style="color:#4ade80;">
                >>> [Python Betiği Çalıştırıldı - Çıktı Üretilmedi]
            </div>
        `;
        window.lastRunCodeState = { lang: 'python', hasError: false, error: null, output: '' };
    }
}

function runCSharpSandbox(code, outputConsole) {
    outputConsole.innerHTML = `
        <div class="term-line term-prompt" style="color:#a855f7; margin-bottom:6px;">
            ⚡ Microsoft (R) .NET SDK version 9.0.100 [CoreCLR 9.0.26]
        </div>
        <div class="term-line" style="color:#475569; margin-bottom:10px;">
            Executing: bin/Debug/net9.0/CodPlusApp.exe
            -------------------------------------------------------------
        </div>
    `;

    function reportCsError(errMsg) {
        outputConsole.innerHTML += `<div class="term-line term-err" style="color:#f43f5e; font-weight:bold; margin-top:6px;"><i class="fa-solid fa-circle-xmark"></i> ${escapeHtml(errMsg)}</div>`;
        window.lastRunCodeState = { lang: 'csharp', hasError: true, error: errMsg, output: '' };
    }

    function csErr(codeId, msg) {
        const e = new Error(`${codeId}: ${msg}`);
        e.isCsErr = true;
        return e;
    }

    // 1. ÖN SÖZDİZİMİ & DERLEYİCİ KONTROLÜ (Yorum temizleme + dengeli parantez + temel hatalar)
    const inputQueue = [];
    {
        const inputLineRe = /^\s*\/\/\s*INPUT\s*:\s*(.*)$/gim;
        let inM;
        while ((inM = inputLineRe.exec(code)) !== null) {
            inputQueue.push(inM[1].trim());
        }
    }
    const vfs = {};

    let stripped = '';
    {
        let i = 0;
        const len = code.length;
        let lineNo = 1;
        while (i < len) {
            const ch = code[i];
            if (ch === '\n') { lineNo++; stripped += '\n'; i++; continue; }
            if (ch === '/' && code[i + 1] === '/') {
                while (i < len && code[i] !== '\n') i++;
                continue;
            }
            if (ch === '/' && code[i + 1] === '*') {
                const startLine = lineNo;
                i += 2;
                let closed = false;
                while (i < len) {
                    if (code[i] === '\n') { lineNo++; stripped += '\n'; }
                    if (code[i] === '*' && code[i + 1] === '/') { i += 2; closed = true; break; }
                    i++;
                }
                if (!closed) { reportCsError(`CS1035: End-of-file found, '*/' expected (Satır ${startLine})`); return; }
                continue;
            }
            if (ch === '$' && code[i + 1] === '"') {
                stripped += '$"'; i += 2;
                let closed = false;
                while (i < len && code[i] !== '\n') {
                    stripped += code[i];
                    if (code[i] === '\\' && i + 1 < len) { stripped += code[i + 1]; i += 2; continue; }
                    if (code[i] === '"') { closed = true; i++; break; }
                    i++;
                }
                if (!closed) { reportCsError(`CS1010: Newline in constant — kapatılmamış string (Satır ${lineNo})`); return; }
                continue;
            }
            if (ch === '"' || ch === "'") {
                const q = ch;
                stripped += q; i++;
                let closed = false;
                while (i < len && code[i] !== '\n') {
                    stripped += code[i];
                    if (code[i] === '\\' && i + 1 < len) { stripped += code[i + 1]; i += 2; continue; }
                    if (code[i] === q) { closed = true; i++; break; }
                    i++;
                }
                if (!closed) { reportCsError(`CS1010: Newline in constant — kapatılmamış tırnak (Satır ${lineNo})`); return; }
                continue;
            }
            stripped += ch;
            i++;
        }
    }

    if (!stripped.trim()) {
        outputConsole.innerHTML += `<div class="term-line term-success" style="color:#a855f7;">[Build succeeded. 0 Warning(s), 0 Error(s).]</div>`;
        window.lastRunCodeState = { lang: 'csharp', hasError: false, error: null, output: '' };
        return;
    }

    // Dengeli parantez & süslü parantez kontrolü
    {
        const stack = [];
        let quote = null;
        for (let i = 0; i < stripped.length; i++) {
            const ch = stripped[i];
            if (quote) {
                if (ch === '\\') { i++; continue; }
                if (ch === quote) quote = null;
                continue;
            }
            if (ch === '"' || ch === "'") { quote = ch; continue; }
            if (ch === '(' || ch === '[' || ch === '{') stack.push(ch);
            else if (ch === ')' || ch === ']' || ch === '}') {
                const top = stack.pop();
                if ((ch === ')' && top !== '(') || (ch === ']' && top !== '[') || (ch === '}' && top !== '{')) {
                    reportCsError(`CS1513: Eşleşmeyen '${ch}' parantezi tespit edildi.`);
                    return;
                }
            }
        }
        if (stack.length > 0) {
            const miss = stack[stack.length - 1] === '{' ? '}' : (stack[stack.length - 1] === '(' ? ')' : ']');
            reportCsError(`CS1513: ${miss} expected — kapatılmamış blok veya parantez.`);
            return;
        }
    }

    // Başlangıç düzeyi C# sözdizimi tuzakları (string dışı)
    function stripAllStringsForCheck(src) {
        return src.replace(/\$?"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');
    }
    const noStrCode = stripAllStringsForCheck(stripped);

    if (/^\s*(print|console\.log)\s*\(/im.test(noStrCode)) {
        reportCsError("CS0103: C#'ta ekrana yazdırmak için 'Console.WriteLine(...);' kullanılır.");
        return;
    }
    if (/\bConsole\.WriteLn\b/i.test(noStrCode) || /\bconsole\.writeline\b/.test(noStrCode)) {
        reportCsError("CS0117: 'Console' tanımı büyük-küçük harfe duyarlıdır — doğrusu 'Console.WriteLine' olmalıdır.");
        return;
    }
    if (/\belif\b/.test(noStrCode)) {
        reportCsError("CS0103: C#'ta 'elif' yoktur; bunun yerine 'else if (...)' kullanılır.");
        return;
    }
    {
        const condLines = noStrCode.split('\n');
        for (let k = 0; k < condLines.length; k++) {
            const cleanLine = condLines[k].replace(/\/\/.*$/, '').trim();
            const m = cleanLine.match(/\b(?:if|else\s+if|while)\s*\(([^)]+)\)/);
            if (m && /(^|[^=!<>])=([^=>]|$)/.test(m[1])) {
                reportCsError(`CS0029: Koşul içinde atama ('=') yapılamaz; eşitlik için '==' kullanın (Satır ${k + 1}).`);
                return;
            }
            if (cleanLine && !/^(\/\*|\*|\[)/.test(cleanLine)
                && !/[;{},:(\[+\-*/%=&|?]$/.test(cleanLine) && !/=>$/.test(cleanLine)
                && !/^(?:using|namespace|class|interface|record|struct|enum|if|else|for|foreach|while|switch|case|default|try|catch|finally)\b/.test(cleanLine)) {
                let nextClean = '';
                for (let n = k + 1; n < condLines.length; n++) {
                    const nc = condLines[n].replace(/\/\/.*$/, '').trim();
                    if (nc && !/^(\/\*|\*)/.test(nc)) { nextClean = nc; break; }
                }
                if (!nextClean || !/^[.{}=>?:&|+\-*/%)\]]/.test(nextClean)) {
                    reportCsError(`CS1002: ; expected (Satır ${k + 1}).`);
                    return;
                }
            }
        }
    }

    // Yardımcı ifade parçalama
    function splitTopLevel(str, sepChar = ',') {
        const res = [];
        let depthP = 0, depthB = 0, depthC = 0, depthG = 0, quote = null, start = 0;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (quote) {
                if (ch === '\\') { i++; continue; }
                if (ch === quote) quote = null;
                continue;
            }
            if (ch === '"' || ch === "'") { quote = ch; continue; }
            if (ch === '(') depthP++;
            else if (ch === ')') depthP--;
            else if (ch === '[') depthB++;
            else if (ch === ']') depthB--;
            else if (ch === '{') depthC++;
            else if (ch === '}') depthC--;
            else if (ch === '<' && str[i + 1] !== '=' && str[i + 1] !== '<' && (depthG > 0 || /(?:List|Dictionary|HashSet|Task|Func|Action|IEnumerable|IList|ICollection|Deserialize|Depo|Repository|Kutu|Sonuc|Result|Servis)\s*$/.test(str.slice(0, i)))) depthG++;
            else if (ch === '>' && depthG > 0) depthG--;
            else if (ch === sepChar && depthP === 0 && depthB === 0 && depthC === 0 && depthG === 0) {
                res.push(str.slice(start, i).trim());
                start = i + 1;
            }
        }
        const tail = str.slice(start).trim();
        if (tail) res.push(tail);
        return res;
    }

    function findMatchingOpen(str, openCh, closeCh) {
        if (!str || !str.endsWith(closeCh)) return -1;
        const stack = [];
        let quote = null;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (quote) { if (ch === '\\') { i++; continue; } if (ch === quote) quote = null; continue; }
            if (ch === '"' || ch === "'") { quote = ch; continue; }
            if (ch === openCh) stack.push(i);
            else if (ch === closeCh) {
                const o = stack.pop();
                if (i === str.length - 1) return o !== undefined ? o : -1;
            }
        }
        return -1;
    }

    function findLastTopDot(str) {
        let dp = 0, db = 0, dc = 0, q = null, last = -1;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; }
            if (ch === '"' || ch === "'") { q = ch; continue; }
            if (ch === '(') dp++; else if (ch === ')') dp--;
            else if (ch === '[') db++; else if (ch === ']') db--;
            else if (ch === '{') dc++; else if (ch === '}') dc--;
            else if (ch === '.' && dp === 0 && db === 0 && dc === 0) last = i;
        }
        return last;
    }

    function findTopToken(str, tokens, rightToLeft = false) {
        let dp = 0, db = 0, dc = 0, dg = 0, q = null, found = null;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; }
            if (ch === '"' || ch === "'") { q = ch; continue; }
            if (ch === '(') dp++; else if (ch === ')') dp--;
            else if (ch === '[') db++; else if (ch === ']') db--;
            else if (ch === '{') dc++; else if (ch === '}') dc--;
            else if (ch === '<' && str[i + 1] !== '=' && str[i + 1] !== '<' && (dg > 0 || /(?:List|Dictionary|HashSet|Task|Func|Action|IEnumerable|IList|ICollection|Deserialize|Depo|Repository|Kutu|Sonuc|Result|Servis)\s*$/.test(str.slice(0, i)))) dg++;
            else if (ch === '>' && dg > 0) dg--;
            else if (dp === 0 && db === 0 && dc === 0 && dg === 0) {
                for (const tok of tokens) {
                    if (str.startsWith(tok, i)) {
                        if (tok === '>' && i > 0 && str[i - 1] === '=') continue; // skip =>
                        if (tok === '=' && (str[i + 1] === '=' || str[i + 1] === '>' || (i > 0 && '=!<>+-*/%'.includes(str[i - 1])))) continue;
                        if ((tok === '+' || tok === '-') && i === 0) continue;
                        if ((tok === '+' || tok === '-') && (str[i + 1] === tok || (i > 0 && str[i - 1] === tok))) continue;
                        if (tok === '-' && i > 0 && /[(=,+\-*/%!?:<>\s]$/.test(str.slice(0, i).trimEnd()) && str.slice(0, i).trim().length > 0 && /[(=,+\-*/%!?:<>]$/.test(str.slice(0, i).trim())) continue;
                        found = { idx: i, token: tok };
                        if (!rightToLeft) return found;
                        i += tok.length - 1;
                        break;
                    }
                }
            }
        }
        return found;
    }

    function findBalancedClose(str, openIdx, openCh, closeCh) {
        let depth = 0, q = null;
        for (let i = openIdx; i < str.length; i++) {
            const ch = str[i];
            if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; }
            if (ch === '"' || ch === "'") { q = ch; continue; }
            if (ch === openCh) depth++;
            else if (ch === closeCh) {
                depth--;
                if (depth === 0) return i;
            }
        }
        return -1;
    }

    // 2. DEYİM AĞACI PARSER (Deyimler & Bloklar)
    function parseStatements(src) {
        const stmts = [];
        let i = 0;
        const n = src.length;
        const skipWs = () => { while (i < n && /\s/.test(src[i])) i++; };

        while (i < n) {
            skipWs();
            if (i >= n) break;

            // using System; gibi bildirimler
            if (/^using\s+[a-zA-Z_][\w.]*\s*;/.test(src.slice(i))) {
                const semi = src.indexOf(';', i);
                i = semi + 1;
                continue;
            }
            // File-scoped namespace X.Y;
            if (/^namespace\s+[a-zA-Z_][\w.]*\s*;/.test(src.slice(i))) {
                i = src.indexOf(';', i) + 1;
                continue;
            }
            // namespace X { ... }
            if (/^namespace\s+[a-zA-Z_][\w.]*/.test(src.slice(i))) {
                const b = src.indexOf('{', i);
                if (b !== -1) {
                    const c = findBalancedClose(src, b, '{', '}');
                    stmts.push(...parseStatements(src.slice(b + 1, c)));
                    i = c + 1;
                    continue;
                }
            }
            // enum Tanımı: [modifiers] enum Name { ... }
            const enumMatch = src.slice(i).match(/^(?:(?:public|private|protected|internal)\s+)*enum\s+([A-Za-z_]\w*)\s*\{/);
            if (enumMatch) {
                const openB = i + enumMatch[0].length - 1;
                const closeB = findBalancedClose(src, openB, '{', '}');
                stmts.push({ kind: 'enumDecl', name: enumMatch[1], bodySrc: src.slice(openB + 1, closeB) });
                i = closeB + 1;
                continue;
            }

            // Sütun/Sınıf/Arayüz/Record tanımı: [modifiers] (class|interface|record) Name ...
            const rest = src.slice(i);
            const typeMatch = rest.match(/^(?:(?:public|private|protected|internal|static|abstract|sealed|partial)\s+)*(class|interface|record)\s+([A-Za-z_]\w*)(?:<[^>]+>)?(?:\s*\(([^)]*)\))?(?:\s*:\s*([^{;]+))?/);
            if (typeMatch) {
                const afterHdr = i + typeMatch[0].length;
                let k = afterHdr;
                while (k < n && /\s/.test(src[k])) k++;
                if (typeMatch[1] === 'record' && src[k] === ';') {
                    stmts.push({ kind: 'recordDecl', name: typeMatch[2], paramsStr: typeMatch[3] || '' });
                    i = k + 1;
                    continue;
                }
                if (src[k] === '{') {
                    const closeB = findBalancedClose(src, k, '{', '}');
                    stmts.push({
                        kind: 'typeDecl',
                        typeKind: typeMatch[1],
                        isAbstract: /\babstract\b/.test(rest.slice(0, rest.indexOf(typeMatch[1]))),
                        name: typeMatch[2],
                        baseName: typeMatch[4] ? typeMatch[4].trim().split(',')[0].trim() : null,
                        bodySrc: src.slice(k + 1, closeB)
                    });
                    i = closeB + 1;
                    continue;
                }
            }

            // do { ... } while (...);
            if (rest[0] === '{') {
                const bc = findBalancedClose(src, i, '{', '}');
                stmts.push({ kind: 'block', body: parseStatements(src.slice(i + 1, bc)) });
                i = bc + 1;
                continue;
            }
            if (/^do\b/.test(rest) && (rest[2] === '{' || /\s/.test(rest[2]))) {
                const openB = src.indexOf('{', i + 2);
                const closeB = findBalancedClose(src, openB, '{', '}');
                const afterDo = src.slice(closeB + 1);
                const wMatch = afterDo.match(/^\s*while\s*\(/);
                if (!wMatch) throw csErr('CS1003', "'do' döngüsü sonunda 'while (...);' bekleniyor.");
                const wOpen = closeB + 1 + wMatch[0].length - 1;
                const wClose = findBalancedClose(src, wOpen, '(', ')');
                let semi = wClose + 1;
                while (semi < n && /\s/.test(src[semi])) semi++;
                if (src[semi] === ';') semi++;
                stmts.push({ kind: 'doWhile', body: parseStatements(src.slice(openB + 1, closeB)), cond: src.slice(wOpen + 1, wClose).trim() });
                i = semi;
                continue;
            }

            // if / try / for / foreach / while / switch blokları
            const ctrlMatch = rest.match(/^(if|for|foreach|while|switch|try)\b/);
            if (ctrlMatch && (ctrlMatch[1] === 'try' || /^[\s(]/.test(rest[ctrlMatch[1].length] || ''))) {
                const kw = ctrlMatch[1];
                if (kw === 'try') {
                    const openB = src.indexOf('{', i + 3);
                    const closeB = findBalancedClose(src, openB, '{', '}');
                    const tryBody = parseStatements(src.slice(openB + 1, closeB));
                    i = closeB + 1;
                    let catchVar = null, catchBody = null, finallyBody = null;
                    skipWs();
                    if (/^catch\b/.test(src.slice(i))) {
                        let cOpen = src.indexOf('{', i);
                        const parenPos = src.indexOf('(', i);
                        if (parenPos !== -1 && parenPos < cOpen) {
                            const pClose = findBalancedClose(src, parenPos, '(', ')');
                            const cInner = src.slice(parenPos + 1, pClose).trim();
                            const cParts = cInner.split(/\s+/);
                            catchVar = cParts[cParts.length - 1];
                            cOpen = src.indexOf('{', pClose);
                        }
                        const cClose = findBalancedClose(src, cOpen, '{', '}');
                        catchBody = parseStatements(src.slice(cOpen + 1, cClose));
                        i = cClose + 1;
                    }
                    skipWs();
                    if (/^finally\b/.test(src.slice(i))) {
                        const fOpen = src.indexOf('{', i);
                        const fClose = findBalancedClose(src, fOpen, '{', '}');
                        finallyBody = parseStatements(src.slice(fOpen + 1, fClose));
                        i = fClose + 1;
                    }
                    stmts.push({ kind: 'try', tryBody, catchVar, catchBody, finallyBody });
                    continue;
                }
                const pOpen = src.indexOf('(', i + kw.length);
                const pClose = findBalancedClose(src, pOpen, '(', ')');
                const hdr = src.slice(pOpen + 1, pClose).trim();
                let k = pClose + 1;
                while (k < n && /\s/.test(src[k])) k++;
                let body, nextIdx;
                if (src[k] === '{') {
                    const bClose = findBalancedClose(src, k, '{', '}');
                    body = kw === 'switch' ? src.slice(k + 1, bClose) : parseStatements(src.slice(k + 1, bClose));
                    nextIdx = bClose + 1;
                } else {
                    // tek satır gövde
                    const single = readSimpleUntilSemiOrBlockEnd(k);
                    body = parseStatements(single.hasSemi ? (single.text + ';') : single.text);
                    nextIdx = single.end;
                }
                i = nextIdx;
                if (kw === 'if') {
                    const branches = [{ cond: hdr, body }];
                    let elseBody = null;
                    while (true) {
                        skipWs();
                        if (/^else\s+if\b/.test(src.slice(i))) {
                            const epOpen = src.indexOf('(', i + 4);
                            const epClose = findBalancedClose(src, epOpen, '(', ')');
                            const ehdr = src.slice(epOpen + 1, epClose).trim();
                            let ek = epClose + 1;
                            while (ek < n && /\s/.test(src[ek])) ek++;
                            if (src[ek] === '{') {
                                const ebClose = findBalancedClose(src, ek, '{', '}');
                                branches.push({ cond: ehdr, body: parseStatements(src.slice(ek + 1, ebClose)) });
                                i = ebClose + 1;
                            } else {
                                const single = readSimpleUntilSemiOrBlockEnd(ek);
                                branches.push({ cond: ehdr, body: parseStatements(single.hasSemi ? (single.text + ';') : single.text) });
                                i = single.end;
                            }
                        } else if (/^else\b/.test(src.slice(i))) {
                            let ek = i + 4;
                            while (ek < n && /\s/.test(src[ek])) ek++;
                            if (src[ek] === '{') {
                                const ebClose = findBalancedClose(src, ek, '{', '}');
                                elseBody = parseStatements(src.slice(ek + 1, ebClose));
                                i = ebClose + 1;
                            } else {
                                const single = readSimpleUntilSemiOrBlockEnd(ek);
                                elseBody = parseStatements(single.hasSemi ? (single.text + ';') : single.text);
                                i = single.end;
                            }
                            break;
                        } else break;
                    }
                    stmts.push({ kind: 'if', branches, elseBody });
                } else {
                    stmts.push({ kind: kw, hdr, body });
                }
                continue;
            }

            // Yerel veya static metot tanımı: [modifiers] RetType Name(params) { ... } (veya => expr;)
            const fnMatch = rest.match(/^(?:(?:public|private|protected|internal|static|async|virtual|override|abstract)\s+)*([A-Za-z_][\w<>\[\],?\s]*?)\s+([A-Za-z_]\w*)\s*\(/);
            if (fnMatch && !['return', 'new', 'throw', 'await', 'typeof', 'nameof', 'if', 'while', 'for', 'switch'].includes(fnMatch[1].trim())) {
                const pOpen = i + fnMatch[0].length - 1;
                const pClose = findBalancedClose(src, pOpen, '(', ')');
                let k = pClose + 1;
                while (k < n && /\s/.test(src[k])) k++;
                if (src[k] === '{') {
                    const bClose = findBalancedClose(src, k, '{', '}');
                    stmts.push({
                        kind: 'funcDecl',
                        retType: fnMatch[1].trim(),
                        name: fnMatch[2],
                        paramsStr: src.slice(pOpen + 1, pClose).trim(),
                        body: parseStatements(src.slice(k + 1, bClose))
                    });
                    i = bClose + 1;
                    continue;
                }
                if (src.slice(k, k + 2) === '=>') {
                    const single = readSimpleUntilSemiOrBlockEnd(k + 2);
                    stmts.push({
                        kind: 'funcDecl',
                        retType: fnMatch[1].trim(),
                        name: fnMatch[2],
                        paramsStr: src.slice(pOpen + 1, pClose).trim(),
                        body: [{ kind: 'simple', text: `return ${single.text.replace(/;$/, '')}` }]
                    });
                    i = single.end;
                    continue;
                }
            }

            // Basit noktalı virgül deyimi (using var dahil)
            const simple = readSimpleUntilSemiOrBlockEnd(i);
            const txt = simple.text.trim();
            if (!simple.hasSemi && txt) {
                throw csErr('CS1002', `; expected — '${txt.slice(0, 40)}' sonunda noktalı virgül eksik.`);
            }
            if (txt) {
                const cleanTxt = txt.replace(/^using\s+/, '').trim();
                stmts.push({ kind: 'simple', text: cleanTxt });
            }
            i = simple.end;
        }
        return stmts;

        function readSimpleUntilSemiOrBlockEnd(startIdx) {
            let dp = 0, db = 0, dc = 0, q = null;
            for (let k = startIdx; k < n; k++) {
                const c = src[k];
                if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; continue; }
                if (c === '"' || c === "'") { q = c; continue; }
                if (c === '(') dp++; else if (c === ')') dp--;
                else if (c === '[') db++; else if (c === ']') db--;
                else if (c === '{') dc++; else if (c === '}') dc--;
                else if (c === ';' && dp === 0 && db === 0 && dc === 0) {
                    return { text: src.slice(startIdx, k).trim(), end: k + 1, hasSemi: true };
                }
            }
            return { text: src.slice(startIdx).trim(), end: n, hasSemi: false };
        }
    }

    // 3. ÇALIŞTIRMA ORTAMI (Değer sarmalayıcı, OOP, LINQ, Async)
    const outLines = [];
    const rootScope = { parent: null, vars: {} };
    const typesMap = {};
    const enumsMap = {};
    const funcsMap = {};

    function makeDouble(v) { return { __csDouble: true, value: Number(v) }; }
    function unwrapRaw(v) { return (v && typeof v === 'object' && v.__csDouble) ? v.value : v; }
    function unwrapNum(v) {
        if (v && typeof v === 'object' && v.__csEnum) return v.value;
        const raw = unwrapRaw(v);
        if (typeof raw === 'number') return raw;
        if (typeof raw === 'boolean') return raw ? 1 : 0;
        const n = Number(raw);
        return isNaN(n) ? 0 : n;
    }
    function isCsFloat(v) { return Boolean(v && typeof v === 'object' && v.__csDouble); }

    function formatCsVal(v) {
        if (v === null || v === undefined) return '';
        if (v && v.__csEnum) return v.name;
        if (v && v.__csDouble) return String(v.value);
        if (v === true) return 'True';
        if (v === false) return 'False';
        if (v && v.__csObj) return `${v.__type.name}`;
        if (Array.isArray(v)) return '[' + v.map(formatCsVal).join(', ') + ']';
        if (v && v.__csList) return '[' + v.items.map(formatCsVal).join(', ') + ']';
        return String(v);
    }

    function createScope(parent) { return { parent, vars: {} }; }
    function getVar(sc, name) {
        let cur = sc;
        while (cur) {
            if (Object.prototype.hasOwnProperty.call(cur.vars, name)) return { found: true, value: cur.vars[name], owner: cur };
            cur = cur.parent;
        }
        if (name !== 'this') {
            const tf = getVar(sc, 'this');
            if (tf.found && tf.value && tf.value.__csObj && Object.prototype.hasOwnProperty.call(tf.value, name)) {
                return { found: true, value: tf.value[name], owner: { vars: tf.value } };
            }
        }
        return { found: false, value: undefined, owner: null };
    }
    function declareVar(sc, name, val) { sc.vars[name] = val; }
    function assignVar(sc, name, val) {
        const f = getVar(sc, name);
        if (f.found) { f.owner.vars[name] = val; return; }
        sc.vars[name] = val;
    }

    function registerTypeDecl(stmt) {
        if (stmt.kind === 'enumDecl') {
            const members = {};
            let curVal = 0;
            splitTopLevel(stmt.bodySrc, ',').filter(Boolean).forEach(entry => {
                const eqIdx = entry.indexOf('=');
                if (eqIdx !== -1) {
                    const mName = entry.slice(0, eqIdx).trim();
                    const parsedV = parseInt(entry.slice(eqIdx + 1).trim(), 10);
                    curVal = isNaN(parsedV) ? curVal : parsedV;
                    members[mName] = { __csEnum: stmt.name, name: mName, value: curVal };
                } else {
                    const mName = entry.trim();
                    members[mName] = { __csEnum: stmt.name, name: mName, value: curVal };
                }
                curVal++;
            });
            enumsMap[stmt.name] = members;
            return;
        }
        if (stmt.kind === 'recordDecl') {
            const propTypes = {};
            const props = splitTopLevel(stmt.paramsStr, ',').filter(Boolean).map(p => {
                const pts = p.trim().split(/\s+/);
                const pName = pts[pts.length - 1];
                const pType = pts.slice(0, -1).join(' ');
                propTypes[pName] = pType;
                return pName;
            });
            typesMap[stmt.name] = {
                kind: 'record',
                name: stmt.name,
                baseName: null,
                recordProps: props,
                propTypes,
                props: {},
                methods: [],
                constructors: [{ params: props.map(n => ({ name: n, mode: 'val', defExpr: null })), body: [], baseArgs: [] }]
            };
            return;
        }
        const t = {
            kind: stmt.isAbstract ? 'abstract' : stmt.typeKind,
            name: stmt.name,
            baseName: stmt.baseName,
            props: {},
            methods: [],
            constructors: []
        };
        // Sınıf gövdesi içindeki alan, özellik, yapıcı ve metotları ayrıştır
        const s = stmt.bodySrc;
        let idx = 0, len = s.length;
        const skip = () => { while (idx < len && /\s/.test(s[idx])) idx++; };
        while (idx < len) {
            skip();
            if (idx >= len) break;
            const rem = s.slice(idx);
            // Yapıcı metot: [public|private] ClassName(params) [: base(args)] { body }
            const ctorMatch = rem.match(new RegExp(`^(?:(?:public|private|protected|internal)\\s+)*${stmt.name}\\s*\\(`));
            if (ctorMatch) {
                const pO = idx + ctorMatch[0].length - 1;
                const pC = findBalancedClose(s, pO, '(', ')');
                let k = pC + 1;
                while (k < len && /\s/.test(s[k])) k++;
                let baseArgs = [];
                if (s.slice(k).startsWith(':')) {
                    const bMatch = s.slice(k).match(/^:\s*base\s*\(/);
                    if (bMatch) {
                        const bo = k + bMatch[0].length - 1;
                        const bc = findBalancedClose(s, bo, '(', ')');
                        const innerB = s.slice(bo + 1, bc).trim();
                        baseArgs = innerB ? splitTopLevel(innerB, ',') : [];
                        k = bc + 1;
                        while (k < len && /\s/.test(s[k])) k++;
                    }
                }
                const bClose = findBalancedClose(s, k, '{', '}');
                t.constructors.push({
                    params: parseParamList(s.slice(pO + 1, pC)),
                    baseArgs,
                    body: parseStatements(s.slice(k + 1, bClose))
                });
                idx = bClose + 1;
                continue;
            }
            // Property: public Type Name { get; set; } [= val;]
            const propMatch = rem.match(/^(?:(?:public|private|protected|internal|static|virtual|override)\s+)*([A-Za-z_][\w<>\[\],?\s]*?)\s+([A-Za-z_]\w*)\s*\{\s*get\s*;(?:\s*(?:private\s+)?set\s*;)?\s*\}(?:\s*=\s*([^;]+)\s*;)?/);
            if (propMatch) {
                t.props[propMatch[2]] = propMatch[3] ? evalExpr(propMatch[3].trim(), rootScope) : null;
                idx += propMatch[0].length;
                continue;
            }
            // Metot
            const mMatch = rem.match(/^(?:(?:public|private|protected|internal|static|async|virtual|override|abstract)\s+)*([A-Za-z_][\w<>\[\],?\s]*?)\s+([A-Za-z_]\w*)\s*\(/);
            if (mMatch) {
                const isStatic = /\bstatic\b/.test(mMatch[0]);
                const pO = idx + mMatch[0].length - 1;
                const pC = findBalancedClose(s, pO, '(', ')');
                let k = pC + 1;
                while (k < len && /\s/.test(s[k])) k++;
                if (s[k] === ';') {
                    // abstract veya interface imzası
                    t.methods.push({ name: mMatch[2], params: parseParamList(s.slice(pO + 1, pC)), body: [], isStatic });
                    idx = k + 1;
                    continue;
                }
                if (s[k] === '=') { // =>
                    const semi = s.indexOf(';', k);
                    const exprStr = s.slice(k + 2, semi).trim();
                    t.methods.push({ name: mMatch[2], params: parseParamList(s.slice(pO + 1, pC)), body: [{ kind: 'simple', text: `return ${exprStr}` }], isStatic });
                    idx = semi + 1;
                    continue;
                }
                const bC = findBalancedClose(s, k, '{', '}');
                t.methods.push({ name: mMatch[2], params: parseParamList(s.slice(pO + 1, pC)), body: parseStatements(s.slice(k + 1, bC)), isStatic });
                idx = bC + 1;
                continue;
            }
            // Alan (field): private string _ad = ...;
            const fMatch = rem.match(/^([^;{}]+);/);
            if (fMatch) {
                const decl = fMatch[1].replace(/^(?:(?:public|private|protected|internal|static|readonly|const)\s+)+/, '').trim();
                const eq = decl.indexOf('=');
                if (eq !== -1) {
                    const lhs = decl.slice(0, eq).trim().split(/\s+/);
                    const rhs = decl.slice(eq + 1).trim();
                    t.props[lhs[lhs.length - 1]] = evalExpr(rhs, rootScope);
                } else {
                    const pts = decl.split(/\s+/);
                    t.props[pts[pts.length - 1]] = null;
                }
                idx += fMatch[0].length;
                continue;
            }
            idx++;
        }
        typesMap[stmt.name] = t;
    }

    function parseParamList(str) {
        if (!str || !str.trim()) return [];
        return splitTopLevel(str, ',').filter(Boolean).map(raw => {
            let p = raw.trim();
            let mode = 'val';
            if (/^ref\s+/.test(p)) { mode = 'ref'; p = p.slice(4).trim(); }
            else if (/^out\s+/.test(p)) { mode = 'out'; p = p.slice(4).trim(); }
            const eqIdx = p.indexOf('=');
            let defExpr = null;
            if (eqIdx !== -1) { defExpr = p.slice(eqIdx + 1).trim(); p = p.slice(0, eqIdx).trim(); }
            const toks = p.split(/\s+/);
            return { name: toks[toks.length - 1], mode, defExpr };
        });
    }

    function findClassMethod(typeObj, methodName, arity) {
        let cur = typeObj;
        while (cur) {
            const exact = cur.methods.find(m => m.name === methodName && m.params.length === arity);
            if (exact) return exact;
            const defMatch = cur.methods.find(m => m.name === methodName && m.params.filter(p => !p.defExpr).length <= arity && m.params.length >= arity);
            if (defMatch) return defMatch;
            cur = (cur.baseName && typesMap[cur.baseName]) ? typesMap[cur.baseName] : null;
        }
        return null;
    }

    function invokeFunction(fnDef, argExprs, callerScope, thisObj) {
        const fnScope = createScope(rootScope);
        if (thisObj) fnScope.vars['this'] = thisObj;
        const writebacks = [];
        fnDef.params.forEach((p, idx) => {
            if (idx < argExprs.length) {
                let rawArg = argExprs[idx].trim();
                const refM = rawArg.match(/^(?:ref|out)\s+(?:[A-Za-z_]\w*\s+)?([A-Za-z_]\w*)$/);
                if (refM) {
                    const targetName = refM[1];
                    const curVal = getVar(callerScope, targetName);
                    declareVar(fnScope, p.name, p.mode === 'out' ? 0 : (curVal.found ? curVal.value : 0));
                    writebacks.push({ paramName: p.name, callerName: targetName });
                } else {
                    declareVar(fnScope, p.name, evalExpr(rawArg, callerScope));
                }
            } else if (p.defExpr) {
                declareVar(fnScope, p.name, evalExpr(p.defExpr, callerScope));
            }
        });
        const sig = execBlock(fnDef.body, fnScope, { inLoop: false, inFunc: true });
        writebacks.forEach(wb => {
            const updated = getVar(fnScope, wb.paramName);
            if (updated.found) assignVar(callerScope, wb.callerName, updated.value);
        });
        return sig && sig.type === 'return' ? sig.value : null;
    }

    function evalLambda(lambdaObj, argValues) {
        const lScope = createScope(lambdaObj.scope);
        lambdaObj.params.forEach((p, idx) => declareVar(lScope, p, argValues[idx]));
        return evalExpr(lambdaObj.bodyExpr, lScope);
    }

    function getItemsArray(col) {
        if (Array.isArray(col)) return col;
        if (col && col.__csList) return col.items;
        if (col && col.__csSet) return Array.from(col.items);
        return [];
    }

    function callMethodOrStatic(callee, argExprs, scope) {
        const evalArgs = () => argExprs.map(a => evalExpr(a, scope));

        if (callee === 'Console.WriteLine') {
            if (argExprs.length === 0) outLines.push('');
            else outLines.push(argExprs.map(a => formatCsVal(evalExpr(a, scope))).join(' '));
            return null;
        }
        if (callee === 'Console.Write') {
            const text = argExprs.map(a => formatCsVal(evalExpr(a, scope))).join('');
            if (outLines.length === 0) outLines.push(text);
            else outLines[outLines.length - 1] += text;
            return null;
        }
        if (callee === 'Console.ReadLine') {
            return inputQueue.length > 0 ? inputQueue.shift() : 'Deniz';
        }
        if (callee === 'File.WriteAllText') {
            const args = evalArgs();
            vfs[String(unwrapRaw(args[0] ?? ''))] = String(unwrapRaw(args[1] ?? ''));
            return null;
        }
        if (callee === 'File.Exists') {
            const args = evalArgs();
            return Object.prototype.hasOwnProperty.call(vfs, String(unwrapRaw(args[0] ?? '')));
        }
        if (callee === 'File.ReadAllText') {
            const p = String(unwrapRaw(evalExpr(argExprs[0] || '""', scope)));
            if (!Object.prototype.hasOwnProperty.call(vfs, p)) {
                throw csErr('FileNotFoundException', `Could not find file '${p}'.`);
            }
            return vfs[p];
        }
        const csToPlainJs = (v) => {
            if (v === null || v === undefined) return null;
            if (v && v.__csEnum) return v.value;
            if (v && v.__csDouble) return v.value;
            if (v && v.__csList) return v.items.map(csToPlainJs);
            if (v && v.__csSet) return Array.from(v.items).map(csToPlainJs);
            if (v && v.__csDict) {
                const o = {};
                Object.keys(v.map).forEach(k => { o[k] = csToPlainJs(v.map[k]); });
                return o;
            }
            if (Array.isArray(v)) return v.map(csToPlainJs);
            if (v && v.__csObj) {
                const o = {};
                Object.keys(v).forEach(k => {
                    if (k === '__csObj' || k === '__type' || typeof v[k] === 'function') return;
                    o[k] = csToPlainJs(v[k]);
                });
                return o;
            }
            return v;
        };
        const plainJsToCs = (val, typeHint) => {
            if (val === null || val === undefined) return null;
            const th = (typeHint || '').trim();
            const lMatch = th.match(/^List\s*<([\s\S]+)>$/);
            if (lMatch) {
                const innerT = lMatch[1].trim();
                return { __csList: true, elemType: innerT, items: Array.isArray(val) ? val.map(x => plainJsToCs(x, innerT)) : [] };
            }
            if (enumsMap[th]) {
                if (typeof val === 'number') return Object.values(enumsMap[th]).find(m => m.value === val) ?? val;
                if (typeof val === 'string' && enumsMap[th][val]) return enumsMap[th][val];
            }
            if (typesMap[th] && typeof val === 'object' && !Array.isArray(val)) {
                const cls = typesMap[th];
                const inst = { __csObj: true, __type: cls };
                Object.keys(cls.props || {}).forEach(k => { inst[k] = cls.props[k]; });
                Object.keys(val).forEach(k => {
                    const pType = cls.propTypes && cls.propTypes[k];
                    inst[k] = pType ? plainJsToCs(val[k], pType) : val[k];
                });
                return inst;
            }
            return val;
        };
        if (callee === 'JsonSerializer.Serialize') {
            return JSON.stringify(csToPlainJs(evalExpr(argExprs[0] || 'null', scope)));
        }
        const jsonDesM = callee.match(/^JsonSerializer\.Deserialize\s*<([\s\S]+)>$/);
        if (jsonDesM) {
            const rawJson = String(unwrapRaw(evalExpr(argExprs[0] || '""', scope)));
            let parsed;
            try { parsed = JSON.parse(rawJson); }
            catch (_) { throw csErr('JsonException', 'Geçersiz JSON biçimi — çözümleme başarısız.'); }
            return plainJsToCs(parsed, jsonDesM[1]);
        }
        if (callee === 'Convert.ToInt32' || callee === 'int.Parse') {
            const raw = unwrapRaw(evalExpr(argExprs[0] || '0', scope));
            if (typeof raw === 'string') {
                const t = raw.trim();
                if (!/^[+-]?\d+$/.test(t)) throw csErr('FormatException', `Input string '${raw}' was not in a correct format.`);
                return parseInt(t, 10);
            }
            return Math.trunc(unwrapNum(raw));
        }
        if (callee === 'Convert.ToDouble' || callee === 'double.Parse') {
            const raw = unwrapRaw(evalExpr(argExprs[0] || '0', scope));
            const n = parseFloat(raw);
            if (isNaN(n)) throw csErr('FormatException', `Input string '${raw}' was not in a correct format.`);
            return makeDouble(n);
        }
        if (callee === 'Convert.ToString') return formatCsVal(evalExpr(argExprs[0] || '""', scope));
        if (callee === 'int.TryParse') {
            const srcStr = String(unwrapRaw(evalExpr(argExprs[0] || '""', scope))).trim();
            const outArg = (argExprs[1] || '').trim();
            const outM = outArg.match(/^out\s+(?:int\s+)?([A-Za-z_]\w*)$/);
            const ok = /^[+-]?\d+$/.test(srcStr);
            if (outM) assignVar(scope, outM[1], ok ? parseInt(srcStr, 10) : 0);
            return ok;
        }
        if (callee === 'string.Join') {
            const args = evalArgs();
            return getItemsArray(args[1]).map(formatCsVal).join(String(unwrapRaw(args[0] ?? '')));
        }
        if (callee === 'string.IsNullOrEmpty') {
            const v = unwrapRaw(evalExpr(argExprs[0] || 'null', scope));
            return !v || String(v).length === 0;
        }
        if (callee === 'Math.Max') { const a = evalArgs(); return Math.max(unwrapNum(a[0]), unwrapNum(a[1])); }
        if (callee === 'Math.Min') { const a = evalArgs(); return Math.min(unwrapNum(a[0]), unwrapNum(a[1])); }
        if (callee === 'Math.Abs') return Math.abs(unwrapNum(evalExpr(argExprs[0] || '0', scope)));
        if (callee === 'Math.Round') return Math.round(unwrapNum(evalExpr(argExprs[0] || '0', scope)));
        if (callee === 'Math.Sqrt') return makeDouble(Math.sqrt(unwrapNum(evalExpr(argExprs[0] || '0', scope))));
        if (callee === 'Math.Pow') { const a = evalArgs(); return makeDouble(Math.pow(unwrapNum(a[0]), unwrapNum(a[1]))); }
        if (callee === 'Task.Delay') return null;
        if (callee === 'Task.FromResult') return evalExpr(argExprs[0] || 'null', scope);

        // Kullanıcı metodu
        if (funcsMap[callee]) {
            const fn = funcsMap[callee].find(f => f.params.length === argExprs.length) || funcsMap[callee][0];
            if (fn) return invokeFunction(fn, argExprs, scope, null);
        }
        const lamVar = getVar(scope, callee);
        if (lamVar.found && lamVar.value && lamVar.value.__csLambda) {
            return evalLambda(lamVar.value, evalArgs());
        }

        // Nesne/Koleksiyon/Static sınıf metot çağrısı
        const dotIdx = findLastTopDot(callee);
        if (dotIdx > 0) {
            const targetExpr = callee.slice(0, dotIdx).trim();
            const methodName = callee.slice(dotIdx + 1).trim();

            if (typesMap[targetExpr]) {
                const stMethod = findClassMethod(typesMap[targetExpr], methodName, argExprs.length);
                if (stMethod) return invokeFunction(stMethod, argExprs, scope, null);
            }

            const obj = evalExpr(targetExpr, scope);
            if (obj && obj.__csObj) {
                const instMethod = findClassMethod(obj.__type, methodName, argExprs.length);
                if (instMethod) return invokeFunction(instMethod, argExprs, scope, obj);
            } else if (typeof obj === 'string') {
                const args = evalArgs();
                if (methodName === 'ToUpper') return obj.toUpperCase();
                if (methodName === 'ToLower') return obj.toLowerCase();
                if (methodName === 'Trim') return obj.trim();
                if (methodName === 'Contains') return obj.includes(String(unwrapRaw(args[0] ?? '')));
                if (methodName === 'StartsWith') return obj.startsWith(String(unwrapRaw(args[0] ?? '')));
                if (methodName === 'Replace') return obj.split(String(args[0] ?? '')).join(String(args[1] ?? ''));
            } else if (obj && obj.__csDict) {
                const args = evalArgs();
                const k = String(unwrapRaw(args[0] ?? ''));
                if (methodName === 'Add') { obj.map[k] = args[1]; return null; }
                if (methodName === 'ContainsKey') return Object.prototype.hasOwnProperty.call(obj.map, k);
                if (methodName === 'Remove') { delete obj.map[k]; return true; }
                if (methodName === 'Clear') { obj.map = {}; return null; }
            } else if (obj && obj.__csSet) {
                const args = evalArgs();
                const val = unwrapRaw(args[0]);
                if (methodName === 'Add') {
                    if (obj.items.includes(val)) return false;
                    obj.items.push(val);
                    return true;
                }
                if (methodName === 'Contains') return obj.items.includes(val);
            } else if (Array.isArray(obj) || (obj && obj.__csList)) {
                const arr = Array.isArray(obj) ? obj : obj.items;
                const args = evalArgs();
                if (methodName === 'Add' && obj.__csList) { arr.push(args[0]); return null; }
                if (methodName === 'Remove' && obj.__csList) {
                    const ix = arr.indexOf(args[0]);
                    if (ix !== -1) arr.splice(ix, 1);
                    return ix !== -1;
                }
                if (methodName === 'Clear' && obj.__csList) { arr.length = 0; return null; }
                if (methodName === 'Contains') return arr.includes(args[0]);
                // LINQ
                const elemType = (obj && obj.__csList && obj.elemType) ? obj.elemType : '';
                if (methodName === 'Where') return { __csList: true, elemType, items: arr.filter(x => Boolean(unwrapRaw(evalLambda(args[0], [x])))) };
                if (methodName === 'Select') return { __csList: true, items: arr.map(x => evalLambda(args[0], [x])) };
                if (methodName === 'OrderBy') {
                    const sorted = [...arr].sort((a, b) => {
                        const ka = unwrapRaw(args[0] ? evalLambda(args[0], [a]) : a);
                        const kb = unwrapRaw(args[0] ? evalLambda(args[0], [b]) : b);
                        return (typeof ka === 'number' && typeof kb === 'number') ? ka - kb : String(ka).localeCompare(String(kb));
                    });
                    return { __csList: true, elemType, items: sorted };
                }
                if (methodName === 'OrderByDescending') {
                    const sorted = [...arr].sort((a, b) => {
                        const ka = unwrapRaw(args[0] ? evalLambda(args[0], [a]) : a);
                        const kb = unwrapRaw(args[0] ? evalLambda(args[0], [b]) : b);
                        return (typeof ka === 'number' && typeof kb === 'number') ? kb - ka : String(kb).localeCompare(String(ka));
                    });
                    return { __csList: true, elemType, items: sorted };
                }
                if (methodName === 'FirstOrDefault') {
                    const hit = args[0] ? arr.find(x => Boolean(unwrapRaw(evalLambda(args[0], [x])))) : arr[0];
                    if (hit !== undefined) return hit;
                    const et = elemType.trim();
                    if (/^(?:int|long|short|byte|decimal|double|float)$/.test(et) || (arr.length > 0 && typeof unwrapRaw(arr[0]) === 'number')) return 0;
                    if (et === 'bool' || (arr.length > 0 && typeof unwrapRaw(arr[0]) === 'boolean')) return false;
                    return null;
                }
                if (methodName === 'Any') {
                    return args[0] ? arr.some(x => Boolean(unwrapRaw(evalLambda(args[0], [x])))) : arr.length > 0;
                }
                if (methodName === 'Count') {
                    return args[0] ? arr.filter(x => Boolean(unwrapRaw(evalLambda(args[0], [x])))).length : arr.length;
                }
                if (methodName === 'Sum') {
                    return arr.reduce((acc, x) => acc + unwrapNum(args[0] ? evalLambda(args[0], [x]) : x), 0);
                }
                if (methodName === 'ToList') return { __csList: true, elemType, items: [...arr] };
            } else if (typeof unwrapRaw(obj) === 'number' && methodName === 'ToString') {
                return String(unwrapRaw(obj));
            }
            throw csErr('CS0117', `'${targetExpr}' does not contain a definition for '${methodName}'`);
        }
        throw csErr('CS0103', `The name '${callee}' does not exist in the current context`);
    }

    function instantiateType(typeName, argExprs, initBlock, scope) {
        if (typeName === 'Exception' || typeName === 'ArgumentException' || typeName === 'InvalidOperationException') {
            const msg = argExprs[0] ? String(unwrapRaw(evalExpr(argExprs[0], scope))) : 'Error occurred';
            return { __csObj: true, __type: { name: typeName }, Message: msg };
        }
        const cls = typesMap[typeName];
        if (!cls) throw csErr('CS0246', `The type or namespace name '${typeName}' could not be found`);
        if (cls.kind === 'abstract') throw csErr('CS0144', `Cannot create an instance of the abstract type '${typeName}'`);

        const inst = { __csObj: true, __type: cls };
        // Miras alınan üst sınıf alanlarını yükle
        const chain = [];
        let cur = cls;
        while (cur) { chain.unshift(cur); cur = (cur.baseName && typesMap[cur.baseName]) ? typesMap[cur.baseName] : null; }
        chain.forEach(c => Object.keys(c.props).forEach(k => {
            const v = c.props[k];
            if (v && v.__csList) inst[k] = { __csList: true, elemType: v.elemType, items: [...v.items] };
            else if (v && v.__csDict) inst[k] = { __csDict: true, map: { ...v.map } };
            else if (v && v.__csSet) inst[k] = { __csSet: true, items: [...v.items] };
            else inst[k] = v;
        }));

        if (cls.kind === 'record') {
            cls.recordProps.forEach((p, idx) => {
                inst[p] = idx < argExprs.length ? evalExpr(argExprs[idx], scope) : null;
            });
        } else if (cls.constructors.length > 0) {
            const ctor = cls.constructors.find(c => c.params.length === argExprs.length) || cls.constructors[0];
            if (ctor) {
                const cScope = createScope(rootScope);
                cScope.vars['this'] = inst;
                // : base(...) varsa ata yapıcıyı çalıştır
                if (ctor.baseArgs && ctor.baseArgs.length > 0 && cls.baseName && typesMap[cls.baseName]) {
                    const baseCls = typesMap[cls.baseName];
                    const baseCtor = baseCls.constructors.find(c => c.params.length === ctor.baseArgs.length) || baseCls.constructors[0];
                    if (baseCtor) {
                        ctor.params.forEach((p, i) => { if (i < argExprs.length) declareVar(cScope, p.name, evalExpr(argExprs[i], scope)); });
                        const bScope = createScope(rootScope);
                        bScope.vars['this'] = inst;
                        baseCtor.params.forEach((bp, bi) => { if (bi < ctor.baseArgs.length) declareVar(bScope, bp.name, evalExpr(ctor.baseArgs[bi], cScope)); });
                        execBlock(baseCtor.body, bScope, { inLoop: false, inFunc: true });
                    }
                }
                ctor.params.forEach((p, i) => {
                    if (i < argExprs.length) declareVar(cScope, p.name, evalExpr(argExprs[i], scope));
                    else if (p.defExpr) declareVar(cScope, p.name, evalExpr(p.defExpr, scope));
                });
                execBlock(ctor.body, cScope, { inLoop: false, inFunc: true });
            }
        }
        if (initBlock) {
            splitTopLevel(initBlock, ',').forEach(assignPair => {
                const eq = assignPair.indexOf('=');
                if (eq !== -1) {
                    const prop = assignPair.slice(0, eq).trim();
                    inst[prop] = evalExpr(assignPair.slice(eq + 1).trim(), scope);
                }
            });
        }
        return inst;
    }

    function evalExpr(expr, scope) {
        expr = (expr || '').trim();
        const sc = scope || rootScope;
        if (!expr) return null;
        if (expr.startsWith('await ')) return evalExpr(expr.slice(6), sc);

        // Lambda: x => ... veya (x, y) => ...
        const lamMatch = expr.match(/^(?:\(([^)]*)\)|([A-Za-z_]\w*))\s*=>\s*([\s\S]+)$/);
        if (lamMatch && !findTopToken(expr.split('=>')[0], ['switch'])) {
            const pStr = lamMatch[1] !== undefined ? lamMatch[1] : lamMatch[2];
            const params = splitTopLevel(pStr, ',').filter(Boolean).map(p => p.trim().split(/\s+/).pop());
            return { __csLambda: true, params, bodyExpr: lamMatch[3].trim(), scope: sc };
        }

        // C# 8+ Switch Expression: val switch { p => r, _ => d }
        const swMatch = expr.match(/^(.+?)\s+switch\s*\{([\s\S]+)\}$/);
        if (swMatch) {
            const target = unwrapRaw(evalExpr(swMatch[1].trim(), sc));
            const arms = splitTopLevel(swMatch[2], ',').filter(Boolean);
            for (const arm of arms) {
                const arIdx = arm.indexOf('=>');
                if (arIdx === -1) continue;
                const pat = arm.slice(0, arIdx).trim();
                const resExpr = arm.slice(arIdx + 2).trim();
                if (pat === '_') return evalExpr(resExpr, sc);
                const relM = pat.match(/^(>=|<=|>|<)\s*(.+)$/);
                if (relM) {
                    const rhs = Number(unwrapRaw(evalExpr(relM[2], sc)));
                    const tNum = Number(target);
                    if ((relM[1] === '>=' && tNum >= rhs) || (relM[1] === '<=' && tNum <= rhs) || (relM[1] === '>' && tNum > rhs) || (relM[1] === '<' && tNum < rhs)) {
                        return evalExpr(resExpr, sc);
                    }
                } else if (unwrapRaw(evalExpr(pat, sc)) === target) {
                    return evalExpr(resExpr, sc);
                }
            }
            return null;
        }

        // En dış parantez grubu
        if (expr.startsWith('(') && expr.endsWith(')') && findMatchingOpen(expr, '(', ')') === 0) {
            return evalExpr(expr.slice(1, -1), sc);
        }

        // Null-coalescing: a ?? b
        const ncTok = findTopToken(expr, ['??']);
        if (ncTok) {
            const left = evalExpr(expr.slice(0, ncTok.idx), sc);
            return (left !== null && left !== undefined) ? left : evalExpr(expr.slice(ncTok.idx + 2), sc);
        }

        // Üçlü karar: cond ? a : b
        const qTok = findTopToken(expr, ['?']);
        if (qTok && expr[qTok.idx + 1] !== '?' && expr[qTok.idx + 1] !== '.') {
            const restTern = expr.slice(qTok.idx + 1);
            const colTok = findTopToken(restTern, [':']);
            if (colTok) {
                const cond = evalExpr(expr.slice(0, qTok.idx), sc);
                return unwrapRaw(cond)
                    ? evalExpr(restTern.slice(0, colTok.idx), sc)
                    : evalExpr(restTern.slice(colTok.idx + 1), sc);
            }
        }

        // Mantıksal: || -> && -> !
        const orTok = findTopToken(expr, ['||']);
        if (orTok) return Boolean(unwrapRaw(evalExpr(expr.slice(0, orTok.idx), sc))) || Boolean(unwrapRaw(evalExpr(expr.slice(orTok.idx + 2), sc)));
        const andTok = findTopToken(expr, ['&&']);
        if (andTok) return Boolean(unwrapRaw(evalExpr(expr.slice(0, andTok.idx), sc))) && Boolean(unwrapRaw(evalExpr(expr.slice(andTok.idx + 2), sc)));
        if (expr.startsWith('!') && expr[1] !== '=') return !Boolean(unwrapRaw(evalExpr(expr.slice(1), sc)));

        // Karşılaştırmalar: ==, !=, <=, >=, <, >
        const cmpTok = findTopToken(expr, ['==', '!=', '<=', '>=', '<', '>']);
        if (cmpTok) {
            const rawL = evalExpr(expr.slice(0, cmpTok.idx), sc);
            const rawR = evalExpr(expr.slice(cmpTok.idx + cmpTok.token.length), sc);
            const uL = unwrapRaw(rawL), uR = unwrapRaw(rawR);
            const eqCheck = (a, b) => {
                if (a && b && a.__csEnum && b.__csEnum) {
                    return a.__csEnum === b.__csEnum && a.value === b.value;
                }
                if (a && b && a.__csObj && b.__csObj && a.__type.kind === 'record' && a.__type === b.__type) {
                    return a.__type.recordProps.every(p => a[p] === b[p]);
                }
                return a === b;
            };
            if (cmpTok.token === '==') return eqCheck(uL, uR);
            if (cmpTok.token === '!=') return !eqCheck(uL, uR);
            if (cmpTok.token === '<') return Number(uL) < Number(uR);
            if (cmpTok.token === '<=') return Number(uL) <= Number(uR);
            if (cmpTok.token === '>') return Number(uL) > Number(uR);
            if (cmpTok.token === '>=') return Number(uL) >= Number(uR);
        }

        // Toplama & Çıkarma
        const addTok = findTopToken(expr, ['+', '-'], true);
        if (addTok) {
            const rL = evalExpr(expr.slice(0, addTok.idx), sc);
            const rR = evalExpr(expr.slice(addTok.idx + 1), sc);
            if (addTok.token === '+') {
                const uL = unwrapRaw(rL), uR = unwrapRaw(rR);
                if (typeof uL === 'string' || typeof uR === 'string') return formatCsVal(rL) + formatCsVal(rR);
                const sum = unwrapNum(rL) + unwrapNum(rR);
                return (isCsFloat(rL) || isCsFloat(rR)) ? makeDouble(sum) : sum;
            }
            const diff = unwrapNum(rL) - unwrapNum(rR);
            return (isCsFloat(rL) || isCsFloat(rR)) ? makeDouble(diff) : diff;
        }

        // Çarpma, Bölme, Mod
        const mulTok = findTopToken(expr, ['*', '/', '%'], true);
        if (mulTok) {
            const rL = evalExpr(expr.slice(0, mulTok.idx), sc);
            const rR = evalExpr(expr.slice(mulTok.idx + 1), sc);
            const v1 = unwrapNum(rL), v2 = unwrapNum(rR);
            const hasF = isCsFloat(rL) || isCsFloat(rR);
            if (mulTok.token === '*') { const p = v1 * v2; return hasF ? makeDouble(p) : p; }
            if (v2 === 0) throw csErr('DivideByZeroException', 'Attempted to divide by zero.');
            if (mulTok.token === '/') return hasF ? makeDouble(v1 / v2) : Math.trunc(v1 / v2);
            if (mulTok.token === '%') { const m = v1 % v2; return hasF ? makeDouble(m) : m; }
        }

        // Açık tip dönüşümü (Explicit Casting): (int)x, (double)x
        const castM = expr.match(/^\(\s*(int|double|float|decimal|string)\s*\)\s*([\s\S]+)$/);
        if (castM) {
            const val = evalExpr(castM[2], sc);
            if (castM[1] === 'int') return Math.trunc(unwrapNum(val));
            if (castM[1] === 'string') return formatCsVal(val);
            return makeDouble(unwrapNum(val));
        }

        // Tekil +/-
        if (expr.startsWith('-') && expr.length > 1) {
            const val = evalExpr(expr.slice(1), sc);
            return isCsFloat(val) ? makeDouble(-val.value) : -unwrapNum(val);
        }

        // Sabitler & Stringler
        if (expr === 'true') return true;
        if (expr === 'false') return false;
        if (expr === 'null') return null;
        if (expr === 'DateTime.Now') {
            const d = new Date();
            return { Year: d.getFullYear(), Month: d.getMonth() + 1, Day: d.getDate(), Hour: d.getHours(), Minute: d.getMinutes() };
        }
        if (expr.startsWith('$"') && expr.endsWith('"')) {
            return expr.slice(2, -1)
                .replace(/\{([^}]+)\}/g, (_, inner) => formatCsVal(evalExpr(inner.trim(), sc)))
                .replace(/\\n/g, '\n').replace(/\\t/g, '    ');
        }
        if (expr.startsWith('"') && expr.endsWith('"')) {
            return expr.slice(1, -1).replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : (c === 't' ? '    ' : (c === 'r' ? '\r' : c))));
        }
        if (expr.startsWith("'") && expr.endsWith("'")) return expr.slice(1, -1);
        if (/^\d+(?:\.\d+)?[fdm]?$/i.test(expr)) {
            const numStr = expr.replace(/[fdm]$/i, '');
            return (numStr.includes('.') || /[fdm]$/i.test(expr)) ? makeDouble(parseFloat(numStr)) : parseInt(numStr, 10);
        }

        // Array initializer literal: { 10, 20, 30 }
        if (expr.startsWith('{') && expr.endsWith('}') && findMatchingOpen(expr, '{', '}') === 0) {
            const inner = expr.slice(1, -1).trim();
            return inner ? splitTopLevel(inner, ',').map(e => evalExpr(e, sc)) : [];
        }

        // new İfadeleri
        if (/^new\s+/.test(expr)) {
            const arrInitM = expr.match(/^new\s+[A-Za-z_][\w<>]*\s*\[\s*\]\s*\{([\s\S]*)\}$/);
            if (arrInitM) return arrInitM[1].trim() ? splitTopLevel(arrInitM[1], ',').map(e => evalExpr(e, sc)) : [];
            const arrSizeM = expr.match(/^new\s+(int|double|float|string|bool)\s*\[\s*([^\]]+)\s*\]$/);
            if (arrSizeM) {
                const sz = unwrapNum(evalExpr(arrSizeM[2], sc));
                const def = arrSizeM[1] === 'string' ? '' : (arrSizeM[1] === 'bool' ? false : 0);
                return Array.from({ length: Math.max(0, sz) }, () => def);
            }
            const listM = expr.match(/^new\s+List\s*<([^>]+)>\s*(?:\(\s*\))?\s*(?:\{([\s\S]*)\})?$/);
            if (listM) return { __csList: true, elemType: listM[1].trim(), items: (listM[2] && listM[2].trim()) ? splitTopLevel(listM[2], ',').map(e => evalExpr(e, sc)) : [] };
            const dictM = expr.match(/^new\s+Dictionary\s*<[^>]+>\s*(?:\(\s*\))?\s*$/);
            if (dictM) return { __csDict: true, map: {} };
            const setM = expr.match(/^new\s+HashSet\s*<[^>]+>\s*(?:\(\s*\))?\s*$/);
            if (setM) return { __csSet: true, items: [] };
            const objInitM = expr.match(/^new\s+([A-Za-z_]\w*)(?:<([^>]+)>)?\s*(?:\(([^)]*)\))?\s*(?:\{([\s\S]*)\})?$/);
            if (objInitM) {
                const args = (objInitM[3] && objInitM[3].trim()) ? splitTopLevel(objInitM[3], ',') : [];
                return instantiateType(objInitM[1], args, objInitM[4] || null, sc);
            }
        }

        // Metot / Fonksiyon çağrısı
        if (expr.endsWith(')')) {
            const openP = findMatchingOpen(expr, '(', ')');
            if (openP > 0) {
                const callee = expr.slice(0, openP).trim();
                const inner = expr.slice(openP + 1, -1).trim();
                return callMethodOrStatic(callee, inner ? splitTopLevel(inner, ',') : [], sc);
            }
        }

        // İndeksleme: arr[i] veya dict[key]
        if (expr.endsWith(']')) {
            const openB = findMatchingOpen(expr, '[', ']');
            if (openB > 0) {
                const obj = evalExpr(expr.slice(0, openB).trim(), sc);
                const key = unwrapRaw(evalExpr(expr.slice(openB + 1, -1).trim(), sc));
                if (obj && obj.__csDict) return obj.map[String(key)];
                const arr = Array.isArray(obj) ? obj : (obj && obj.__csList ? obj.items : null);
                if (arr) {
                    const idx = Number(key);
                    if (idx < 0 || idx >= arr.length) throw csErr('IndexOutOfRangeException', 'Index was outside the bounds of the array.');
                    return arr[idx];
                }
            }
        }

        // Özellik erişimi: obj.Prop (veya EnumAdi.Uye)
        const dotIdx = findLastTopDot(expr);
        if (dotIdx > 0) {
            const targetExpr = expr.slice(0, dotIdx).trim();
            const prop = expr.slice(dotIdx + 1).trim();
            if (/^[A-Za-z_]\w*$/.test(prop)) {
                if (enumsMap[targetExpr] && Object.prototype.hasOwnProperty.call(enumsMap[targetExpr], prop)) {
                    return enumsMap[targetExpr][prop];
                }
                const obj = evalExpr(targetExpr, sc);
                if (typeof obj === 'string' && prop === 'Length') return obj.length;
                if (Array.isArray(obj) && prop === 'Length') return obj.length;
                if (obj && obj.__csList && prop === 'Count') return obj.items.length;
                if (obj && obj.__csSet && prop === 'Count') return obj.items.length;
                if (obj && obj.__csDict && prop === 'Count') return Object.keys(obj.map).length;
                if (obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, prop)) return obj[prop];
                throw csErr('CS1061', `'${targetExpr}' does not contain a definition for '${prop}'`);
            }
        }

        const vFound = getVar(sc, expr);
        if (vFound.found) return vFound.value;
        if (/^[A-Za-z_]\w*$/.test(expr)) throw csErr('CS0103', `The name '${expr}' does not exist in the current context`);
        throw csErr('CS1525', `Invalid expression term '${expr}'`);
    }

    function execSimpleStmt(raw, scope, state) {
        const s = raw.trim();
        if (!s) return null;
        if (s === 'break') { if (!state.inLoop && !state.inSwitch) throw csErr('CS0139', 'No enclosing loop out of which to break'); return { type: 'break' }; }
        if (s === 'continue') { if (!state.inLoop) throw csErr('CS0139', 'No enclosing loop out of which to continue'); return { type: 'continue' }; }
        if (s === 'return') { return { type: 'return', value: null }; }
        if (/^return\s+/.test(s)) { return { type: 'return', value: evalExpr(s.slice(7), scope) }; }
        if (/^throw\s+/.test(s)) {
            const errObj = evalExpr(s.slice(6), scope);
            const e = new Error(errObj && errObj.Message ? errObj.Message : String(errObj));
            e.isCsThrown = true;
            e.csErrObj = errObj;
            throw e;
        }

        // i++ / i--
        const incM = s.match(/^([A-Za-z_]\w*)(\+\+|--)$/);
        if (incM) {
            const cur = getVar(scope, incM[1]);
            if (!cur.found) throw csErr('CS0103', `The name '${incM[1]}' does not exist`);
            const next = unwrapNum(cur.value) + (incM[2] === '++' ? 1 : -1);
            assignVar(scope, incM[1], isCsFloat(cur.value) ? makeDouble(next) : next);
            return null;
        }

        // Atama: lhs (= | += | -= | *= | /= | %=) rhs
        const eqTok = findTopToken(s, ['+=', '-=', '*=', '/=', '%=', '=']);
        if (eqTok) {
            const lhs = s.slice(0, eqTok.idx).trim();
            const rhs = s.slice(eqTok.idx + eqTok.token.length).trim();
            let val = evalExpr(rhs, scope);

            if (eqTok.token === '=') {
                // Tip bildirimi: [const|readonly] [var|int|double|...] varName
                const declCleaned = lhs.replace(/^(?:(?:const|readonly)\s+)+/, '').trim();
                // dict["key"] = val veya arr[i] = val
                if (declCleaned.endsWith(']')) {
                    const ob = findMatchingOpen(declCleaned, '[', ']');
                    if (ob > 0) {
                        const target = evalExpr(declCleaned.slice(0, ob).trim(), scope);
                        const k = unwrapRaw(evalExpr(declCleaned.slice(ob + 1, -1).trim(), scope));
                        if (target && target.__csDict) target.map[String(k)] = val;
                        else if (Array.isArray(target)) target[Number(k)] = val;
                        else if (target && target.__csList) target.items[Number(k)] = val;
                        return null;
                    }
                }
                // this.Prop = val veya obj.Prop = val
                const dIdx = findLastTopDot(declCleaned);
                if (dIdx > 0) {
                    const obj = evalExpr(declCleaned.slice(0, dIdx).trim(), scope);
                    const prop = declCleaned.slice(dIdx + 1).trim();
                    if (obj && typeof obj === 'object') obj[prop] = val;
                    return null;
                }
                const toks = declCleaned.split(/\s+/);
                if (toks.length >= 2) {
                    const typeTok = toks.slice(0, -1).join(' ');
                    const varName = toks[toks.length - 1];
                    if (/^(?:double|float|decimal)\b/.test(typeTok) && typeof val === 'number') val = makeDouble(val);
                    declareVar(scope, varName, val);
                } else {
                    const cur = getVar(scope, toks[0]);
                    if (cur.found && isCsFloat(cur.value) && typeof val === 'number') val = makeDouble(val);
                    assignVar(scope, toks[0], val);
                }
                return null;
            }
            // Bileşik atama
            const dIdx = findLastTopDot(lhs);
            if (dIdx > 0) {
                const obj = evalExpr(lhs.slice(0, dIdx).trim(), scope);
                const prop = lhs.slice(dIdx + 1).trim();
                const oldV = obj[prop];
                const next = computeCompound(oldV, eqTok.token, val);
                obj[prop] = next;
                return null;
            }
            const cur = getVar(scope, lhs);
            if (!cur.found) throw csErr('CS0103', `The name '${lhs}' does not exist`);
            assignVar(scope, lhs, computeCompound(cur.value, eqTok.token, val));
            return null;
        }

        // Değer atanmamış bildirim: int sayi;
        const bareDecl = s.match(/^(?:int|double|float|decimal|string|bool|char|var)\??\s+([A-Za-z_]\w*)$/);
        if (bareDecl) { declareVar(scope, bareDecl[1], 0); return null; }

        evalExpr(s, scope);
        return null;
    }

    function computeCompound(oldV, op, rV) {
        if (op === '+=' && (typeof unwrapRaw(oldV) === 'string' || typeof unwrapRaw(rV) === 'string')) {
            return formatCsVal(oldV) + formatCsVal(rV);
        }
        const a = unwrapNum(oldV), b = unwrapNum(rV);
        const hasF = isCsFloat(oldV) || isCsFloat(rV);
        let res = a;
        if (op === '+=') res = a + b;
        else if (op === '-=') res = a - b;
        else if (op === '*=') res = a * b;
        else if (op === '/=') {
            if (b === 0) throw csErr('DivideByZeroException', 'Attempted to divide by zero.');
            res = hasF ? (a / b) : Math.trunc(a / b);
        } else if (op === '%=') res = a % b;
        return hasF ? makeDouble(res) : res;
    }

    function execBlock(stmts, scope, state) {
        let guard = 0;
        for (const st of stmts) {
            if (++guard > 3000) throw csErr('RuntimeException', 'Execution limit reached (possible infinite loop).');
            if (st.kind === 'simple') {
                const sig = execSimpleStmt(st.text, scope, state);
                if (sig) return sig;
            } else if (st.kind === 'if') {
                let matched = false;
                for (const br of st.branches) {
                    if (Boolean(unwrapRaw(evalExpr(br.cond, scope)))) {
                        const sig = execBlock(br.body, createScope(scope), state);
                        if (sig) return sig;
                        matched = true;
                        break;
                    }
                }
                if (!matched && st.elseBody) {
                    const sig = execBlock(st.elseBody, createScope(scope), state);
                    if (sig) return sig;
                }
            } else if (st.kind === 'for') {
                const parts = splitTopLevel(st.hdr, ';');
                const fScope = createScope(scope);
                if (parts[0]) execSimpleStmt(parts[0], fScope, state);
                let steps = 0;
                while (parts[1] ? Boolean(unwrapRaw(evalExpr(parts[1], fScope))) : true) {
                    if (++steps > 1000) throw csErr('RuntimeException', 'for loop limit exceeded.');
                    const sig = execBlock(st.body, createScope(fScope), { ...state, inLoop: true });
                    if (sig && sig.type === 'break') break;
                    if (sig && sig.type === 'return') return sig;
                    if (parts[2]) execSimpleStmt(parts[2], fScope, state);
                }
            } else if (st.kind === 'while') {
                let steps = 0;
                while (Boolean(unwrapRaw(evalExpr(st.hdr, scope)))) {
                    if (++steps > 1000) throw csErr('RuntimeException', 'while loop limit exceeded.');
                    const sig = execBlock(st.body, createScope(scope), { ...state, inLoop: true });
                    if (sig && sig.type === 'break') break;
                    if (sig && sig.type === 'return') return sig;
                }
            } else if (st.kind === 'doWhile') {
                let steps = 0;
                do {
                    if (++steps > 1000) throw csErr('RuntimeException', 'do-while loop limit exceeded.');
                    const sig = execBlock(st.body, createScope(scope), { ...state, inLoop: true });
                    if (sig && sig.type === 'break') break;
                    if (sig && sig.type === 'return') return sig;
                } while (Boolean(unwrapRaw(evalExpr(st.cond, scope))));
            } else if (st.kind === 'foreach') {
                const feM = st.hdr.match(/^(?:[A-Za-z_][\w<>\[\],?]*\s+)+([A-Za-z_]\w*)\s+in\s+([\s\S]+)$/);
                if (feM) {
                    const col = getItemsArray(evalExpr(feM[2].trim(), scope));
                    for (const item of col) {
                        const lScope = createScope(scope);
                        declareVar(lScope, feM[1], item);
                        const sig = execBlock(st.body, lScope, { ...state, inLoop: true });
                        if (sig && sig.type === 'break') break;
                        if (sig && sig.type === 'return') return sig;
                    }
                }
            } else if (st.kind === 'switch') {
                const val = unwrapRaw(evalExpr(st.hdr, scope));
                const rawCases = st.body;
                const caseRe = /\b(case\s+[^:]+|default)\s*:/g;
                const labels = [];
                let cm;
                while ((cm = caseRe.exec(rawCases)) !== null) {
                    labels.push({ label: cm[1].trim(), start: cm.index + cm[0].length, headerStart: cm.index });
                }
                let startLabelIdx = -1;
                let defaultIdx = -1;
                for (let li = 0; li < labels.length; li++) {
                    if (labels[li].label === 'default') defaultIdx = li;
                    else {
                        const pat = labels[li].label.slice(4).trim();
                        const pVal = unwrapRaw(evalExpr(pat, scope));
                        if (pVal === val || (pVal && val && pVal.__csEnum && val.__csEnum && pVal.__csEnum === val.__csEnum && pVal.value === val.value)) {
                            startLabelIdx = li;
                            break;
                        }
                    }
                }
                if (startLabelIdx === -1) startLabelIdx = defaultIdx;
                if (startLabelIdx !== -1) {
                    const endPos = (startLabelIdx + 1 < labels.length) ? labels[startLabelIdx + 1].headerStart : rawCases.length;
                    const bodyStmts = parseStatements(rawCases.slice(labels[startLabelIdx].start, endPos));
                    const sig = execBlock(bodyStmts, createScope(scope), { ...state, inSwitch: true });
                    if (sig && sig.type === 'return') return sig;
                }
            } else if (st.kind === 'try') {
                try {
                    const sig = execBlock(st.tryBody, createScope(scope), state);
                    if (sig) return sig;
                } catch (err) {
                    if (st.catchBody) {
                        const cScope = createScope(scope);
                        if (st.catchVar) {
                            const csObj = err.csErrObj || { __csObj: true, __type: { name: 'Exception' }, Message: err.message };
                            declareVar(cScope, st.catchVar, csObj);
                        }
                        const sig = execBlock(st.catchBody, cScope, state);
                        if (sig) return sig;
                    } else throw err;
                } finally {
                    if (st.finallyBody) execBlock(st.finallyBody, createScope(scope), state);
                }
            }
        }
        return null;
    }

    // 4. PROGRAMI DERLE VE ÇALIŞTIR
    try {
        const allStmts = parseStatements(stripped);
        const execStmts = [];
        allStmts.forEach(st => {
            if (st.kind === 'typeDecl' || st.kind === 'recordDecl' || st.kind === 'enumDecl') registerTypeDecl(st);
            else if (st.kind === 'funcDecl') {
                if (!funcsMap[st.name]) funcsMap[st.name] = [];
                funcsMap[st.name].push({ name: st.name, params: parseParamList(st.paramsStr), body: st.body });
            } else execStmts.push(st);
        });

        if (execStmts.length > 0) {
            execBlock(execStmts, rootScope, { inLoop: false, inFunc: false });
        } else {
            // Class içinde Main varsa otomatik çalıştır
            for (const tName of Object.keys(typesMap)) {
                const mainMethod = findClassMethod(typesMap[tName], 'Main', 0);
                if (mainMethod) { invokeFunction(mainMethod, [], rootScope, null); break; }
            }
        }

        if (outLines.length > 0) {
            outLines.forEach(line => {
                outputConsole.innerHTML += `<div class="term-line term-out" style="color:#e2e8f0; white-space:pre-wrap; margin-bottom:3px;">${escapeHtml(line)}</div>`;
            });
            window.lastRunCodeState = { lang: 'csharp', hasError: false, error: null, output: outLines.join('\n') };
        } else {
            outputConsole.innerHTML += `
                <div class="term-line term-success" style="color:#a855f7;">
                    [Build succeeded. 0 Warning(s), 0 Error(s). Process terminated with exit code 0.]
                </div>
            `;
            window.lastRunCodeState = { lang: 'csharp', hasError: false, error: null, output: 'Build Succeeded' };
        }
    } catch (err) {
        reportCsError(err.csErrObj ? `Unhandled exception: ${err.csErrObj.Message}` : (err.message || 'C# Derleme/Çalışma Hatası'));
    }
}

function runSQLSandbox(code, outputConsole) {
    outputConsole.innerHTML = `
        <div class="term-line term-prompt" style="color:#0ea5e9; margin-bottom:6px;">
            🐘 PostgreSQL 16.4 / COD+ Database Query Engine (Port: 5432)
        </div>
        <div class="term-line" style="color:#475569; margin-bottom:10px;">
            Connected to database 'cod_plus_db' as user 'postgres'
            -------------------------------------------------------------
        </div>
    `;

    const reportSqlError = (errMsg) => {
        outputConsole.innerHTML += `<div class="term-line term-err" style="color:#f43f5e; font-weight:bold; margin-top:6px;"><i class="fa-solid fa-circle-xmark"></i> ${escapeHtml(errMsg)}</div>`;
        window.lastRunCodeState = { lang: 'sql', hasError: true, error: errMsg, output: '' };
    };
    const sqlErr = (msg) => {
        const e = new Error(msg);
        e.isSqlErr = true;
        return e;
    };

    // 1. Ön İşleme: Yorum temizleme ve temel sözcüksel denetim
    let cleanedSrc = '';
    {
        let i = 0, len = code.length, pDepth = 0;
        while (i < len) {
            const ch = code[i];
            if (ch === '-' && code[i + 1] === '-') {
                while (i < len && code[i] !== '\n') i++;
                continue;
            }
            if (ch === '/' && code[i + 1] === '*') {
                i += 2;
                let closed = false;
                while (i < len) {
                    if (code[i] === '\n') cleanedSrc += '\n';
                    if (code[i] === '*' && code[i + 1] === '/') { i += 2; closed = true; break; }
                    i++;
                }
                if (!closed) { reportSqlError('ERROR: unterminated /* comment'); return; }
                cleanedSrc += ' ';
                continue;
            }
            if (ch === "'") {
                cleanedSrc += ch; i++;
                let closed = false;
                while (i < len) {
                    cleanedSrc += code[i];
                    if (code[i] === "'") {
                        if (code[i + 1] === "'") { cleanedSrc += "'"; i += 2; continue; }
                        closed = true; i++; break;
                    }
                    i++;
                }
                if (!closed) { reportSqlError('ERROR: unterminated quoted string'); return; }
                continue;
            }
            if (ch === '"') {
                cleanedSrc += ch; i++;
                let closed = false;
                while (i < len) {
                    cleanedSrc += code[i];
                    if (code[i] === '"') { closed = true; i++; break; }
                    i++;
                }
                if (!closed) { reportSqlError('ERROR: unterminated quoted identifier'); return; }
                continue;
            }
            if (ch === '(') pDepth++;
            else if (ch === ')') {
                pDepth--;
                if (pDepth < 0) { reportSqlError('ERROR: syntax error: unbalanced parentheses'); return; }
            }
            cleanedSrc += ch;
            i++;
        }
        if (pDepth !== 0) { reportSqlError('ERROR: syntax error: unbalanced parentheses'); return; }
    }

    if (!cleanedSrc.trim()) {
        outputConsole.innerHTML += `<div class="term-line" style="color:#94a3b8; font-style:italic;">(Yorum satırları dışında çalıştırılacak SQL sorgusu bekleniyor.)</div>`;
        window.lastRunCodeState = { lang: 'sql', hasError: false, error: null, output: '' };
        return;
    }

    // 2. İlişkisel Bellek İçi Veritabanı (cod_plus_db)
    const createInitialDb = () => ({
        ogrenciler: {
            columns: [
                { name: 'id', type: 'INT', pk: true, notNull: true },
                { name: 'ad', type: 'TEXT', notNull: true },
                { name: 'sehir', type: 'TEXT' },
                { name: 'bolum', type: 'TEXT' },
                { name: 'puan', type: 'INT' },
                { name: 'burslu', type: 'BOOLEAN', defaultVal: false },
                { name: 'kayit_yili', type: 'INT' }
            ],
            rows: [
                { id: 1, ad: 'Burak', sehir: 'İstanbul', bolum: 'Yazılım', puan: 95, burslu: true, kayit_yili: 2024 },
                { id: 2, ad: 'Ayşe', sehir: 'Ankara', bolum: 'Veri Bilimi', puan: 92, burslu: true, kayit_yili: 2024 },
                { id: 3, ad: 'Can', sehir: 'İzmir', bolum: 'Yazılım', puan: 78, burslu: false, kayit_yili: 2025 },
                { id: 4, ad: 'Deniz', sehir: 'İstanbul', bolum: 'Veri Bilimi', puan: 98, burslu: true, kayit_yili: 2024 },
                { id: 5, ad: 'Elif', sehir: 'Ankara', bolum: 'Siber Güvenlik', puan: 85, burslu: false, kayit_yili: 2025 },
                { id: 6, ad: 'Mert', sehir: 'Bursa', bolum: 'Yazılım', puan: null, burslu: false, kayit_yili: 2025 }
            ],
            seq: { id: 6 },
            checks: []
        },
        departmanlar: {
            columns: [
                { name: 'id', type: 'INT', pk: true, notNull: true },
                { name: 'ad', type: 'TEXT', notNull: true },
                { name: 'konum', type: 'TEXT' },
                { name: 'butce', type: 'INT' }
            ],
            rows: [
                { id: 1, ad: 'Yazılım', konum: 'İstanbul', butce: 500000 },
                { id: 2, ad: 'Veri', konum: 'Ankara', butce: 350000 },
                { id: 3, ad: 'Tasarım', konum: 'İzmir', butce: 200000 },
                { id: 4, ad: 'Hukuk', konum: 'İstanbul', butce: 150000 }
            ],
            seq: { id: 4 },
            checks: []
        },
        calisanlar: {
            columns: [
                { name: 'id', type: 'INT', pk: true, notNull: true },
                { name: 'ad', type: 'TEXT', notNull: true },
                { name: 'departman_id', type: 'INT', references: { table: 'departmanlar', col: 'id' } },
                { name: 'maas', type: 'INT' },
                { name: 'yonetici_id', type: 'INT' },
                { name: 'ise_giris', type: 'TEXT' }
            ],
            rows: [
                { id: 1, ad: 'Selin', departman_id: 1, maas: 65000, yonetici_id: null, ise_giris: '2022-03-10' },
                { id: 2, ad: 'Kerem', departman_id: 1, maas: 52000, yonetici_id: 1, ise_giris: '2023-05-15' },
                { id: 3, ad: 'Zeynep', departman_id: 2, maas: 58000, yonetici_id: 1, ise_giris: '2023-01-20' },
                { id: 4, ad: 'Emre', departman_id: 2, maas: 46000, yonetici_id: 3, ise_giris: '2024-02-01' },
                { id: 5, ad: 'Derya', departman_id: 3, maas: 44000, yonetici_id: 1, ise_giris: '2024-06-12' },
                { id: 6, ad: 'Okan', departman_id: null, maas: 38000, yonetici_id: null, ise_giris: '2025-01-05' }
            ],
            seq: { id: 6 },
            checks: []
        },
        musteriler: {
            columns: [
                { name: 'id', type: 'INT', pk: true, notNull: true },
                { name: 'ad', type: 'TEXT', notNull: true },
                { name: 'sehir', type: 'TEXT' },
                { name: 'segment', type: 'TEXT' },
                { name: 'email', type: 'TEXT', unique: true }
            ],
            rows: [
                { id: 1, ad: 'Ahmet', sehir: 'İstanbul', segment: 'VIP', email: 'ahmet@cod.dev' },
                { id: 2, ad: 'Buse', sehir: 'Ankara', segment: 'Standart', email: 'buse@cod.dev' },
                { id: 3, ad: 'Cem', sehir: 'İzmir', segment: 'VIP', email: 'cem@cod.dev' },
                { id: 4, ad: 'Dila', sehir: 'İstanbul', segment: 'Standart', email: null }
            ],
            seq: { id: 4 },
            checks: []
        },
        urunler: {
            columns: [
                { name: 'id', type: 'INT', pk: true, notNull: true },
                { name: 'ad', type: 'TEXT', notNull: true },
                { name: 'kategori', type: 'TEXT' },
                { name: 'fiyat', type: 'INT' },
                { name: 'stok', type: 'INT' }
            ],
            rows: [
                { id: 1, ad: 'Laptop', kategori: 'Elektronik', fiyat: 25000, stok: 12 },
                { id: 2, ad: 'Mouse', kategori: 'Elektronik', fiyat: 600, stok: 50 },
                { id: 3, ad: 'Klavye', kategori: 'Elektronik', fiyat: 1400, stok: 30 },
                { id: 4, ad: 'Masa', kategori: 'Ofis', fiyat: 4500, stok: 8 },
                { id: 5, ad: 'Koltuk', kategori: 'Ofis', fiyat: 7500, stok: 5 }
            ],
            seq: { id: 5 },
            checks: []
        },
        siparisler: {
            columns: [
                { name: 'id', type: 'INT', pk: true, notNull: true },
                { name: 'musteri_id', type: 'INT', references: { table: 'musteriler', col: 'id' } },
                { name: 'urun_id', type: 'INT', references: { table: 'urunler', col: 'id' } },
                { name: 'adet', type: 'INT' },
                { name: 'tutar', type: 'INT' },
                { name: 'durum', type: 'TEXT' },
                { name: 'tarih', type: 'TEXT' }
            ],
            rows: [
                { id: 101, musteri_id: 1, urun_id: 1, adet: 1, tutar: 25000, durum: 'Tamamlandı', tarih: '2026-01-10' },
                { id: 102, musteri_id: 1, urun_id: 2, adet: 2, tutar: 1200, durum: 'Tamamlandı', tarih: '2026-01-12' },
                { id: 103, musteri_id: 2, urun_id: 4, adet: 1, tutar: 4500, durum: 'Tamamlandı', tarih: '2026-01-15' },
                { id: 104, musteri_id: 3, urun_id: 3, adet: 2, tutar: 2800, durum: 'Hazırlanıyor', tarih: '2026-01-18' },
                { id: 105, musteri_id: 1, urun_id: 5, adet: 1, tutar: 7500, durum: 'İptal', tarih: '2026-01-20' }
            ],
            seq: { id: 105 },
            checks: []
        }
    });

    const db = {
        tables: createInitialDb(),
        views: {},
        indexes: {}
    };
    const deepClone = (obj) => JSON.parse(JSON.stringify(obj));
    let txSnapshot = null;
    const savepoints = {};

    // 3. Yardımcı Ayrıştırıcılar
    function splitTopLevel(str, sep = ',') {
        const res = [];
        let dp = 0, q = null, start = 0;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (q) {
                if (ch === q) {
                    if (q === "'" && str[i + 1] === "'") { i++; continue; }
                    q = null;
                }
                continue;
            }
            if (ch === "'" || ch === '"') { q = ch; continue; }
            if (ch === '(') dp++;
            else if (ch === ')') dp--;
            else if (dp === 0 && str.startsWith(sep, i)) {
                res.push(str.slice(start, i).trim());
                i += sep.length - 1;
                start = i + 1;
            }
        }
        const tail = str.slice(start).trim();
        if (tail) res.push(tail);
        return res;
    }

    function unwrapParens(s) {
        let str = s.trim();
        while (str.startsWith('(') && str.endsWith(')')) {
            let dp = 0, q = null, wrapped = true;
            for (let i = 0; i < str.length; i++) {
                const ch = str[i];
                if (q) {
                    if (ch === q) { if (q === "'" && str[i + 1] === "'") { i++; continue; } q = null; }
                    continue;
                }
                if (ch === "'" || ch === '"') { q = ch; continue; }
                if (ch === '(') dp++;
                else if (ch === ')') {
                    dp--;
                    if (dp === 0 && i < str.length - 1) { wrapped = false; break; }
                }
            }
            if (!wrapped) break;
            str = str.slice(1, -1).trim();
        }
        return str;
    }

    function stripIdent(id) {
        const s = id.trim();
        if (s.startsWith('"') && s.endsWith('"')) return s.slice(1, -1);
        return s.toLowerCase();
    }

    function cleanNum(v) {
        if (typeof v !== 'number' || !isFinite(v)) return v;
        return Number.isInteger(v) ? v : Math.round(v * 1000000) / 1000000;
    }

    function formatCell(v) {
        if (v === null || v === undefined) return 'NULL';
        if (typeof v === 'boolean') return v ? 'true' : 'false';
        if (typeof v === 'number') return String(cleanNum(v));
        return String(v);
    }

    function findTopKeyword(str, kwList, fromRight = false) {
        let dp = 0, q = null, hit = null, btwPending = 0;
        const up = str.toUpperCase();
        const kwSetUpper = kwList.map(k => k.toUpperCase());
        const skipBtwAnd = kwSetUpper.includes('AND');
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (q) {
                if (ch === q) { if (q === "'" && str[i + 1] === "'") { i++; continue; } q = null; }
                continue;
            }
            if (ch === "'" || ch === '"') { q = ch; continue; }
            if (ch === '(') { dp++; continue; }
            if (ch === ')') { dp--; continue; }
            if (dp !== 0) continue;
            if (skipBtwAnd && (i === 0 || /[\s)(,]/.test(str[i - 1]))) {
                if (/^BETWEEN\b/i.test(up.slice(i))) { btwPending++; i += 6; continue; }
                if (btwPending > 0 && /^AND\b/i.test(up.slice(i))) { btwPending--; i += 2; continue; }
            }
            for (const kw of kwList) {
                const re = new RegExp('^' + kw.replace(/\s+/g, '\\s+') + '\\b', 'i');
                if ((i === 0 || /[\s)(,]/.test(str[i - 1])) && re.test(up.slice(i))) {
                    const m = up.slice(i).match(re);
                    hit = { kw, idx: i, len: m[0].length };
                    if (!fromRight) return hit;
                    i += m[0].length - 1;
                    break;
                }
            }
        }
        return hit;
    }

    function findTopOperator(str, ops, fromRight = false) {
        let dp = 0, q = null, hit = null;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (q) {
                if (ch === q) { if (q === "'" && str[i + 1] === "'") { i++; continue; } q = null; }
                continue;
            }
            if (ch === "'" || ch === '"') { q = ch; continue; }
            if (ch === '(') { dp++; continue; }
            if (ch === ')') { dp--; continue; }
            if (dp !== 0) continue;
            for (const op of ops) {
                if (str.startsWith(op, i)) {
                    if (op === '<' && (str[i + 1] === '>' || str[i + 1] === '=')) continue;
                    if (op === '>' && str[i + 1] === '=') continue;
                    if (op === '-' && (i === 0 || /[(,+\-*/=<>|]$/.test(str.slice(0, i).trim()) || /\b(?:AND|OR|NOT|CASE|WHEN|THEN|ELSE|ON|SET|WHERE|HAVING|BETWEEN)\s*$/i.test(str.slice(0, i)))) continue;
                    if (op === '+' && (i === 0 || /[(,+\-*/=<>|]$/.test(str.slice(0, i).trim()))) continue;
                    hit = { op, idx: i, len: op.length };
                    if (!fromRight) return hit;
                    i += op.length - 1;
                    break;
                }
            }
        }
        return hit;
    }

    function likeToRegex(pattern, caseInsensitive) {
        let rx = '^';
        for (let i = 0; i < pattern.length; i++) {
            const c = pattern[i];
            if (c === '%') rx += '[\\s\\S]*';
            else if (c === '_') rx += '.';
            else rx += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }
        rx += '$';
        return new RegExp(rx, caseInsensitive ? 'i' : '');
    }

    // 4. SQL İfade & Sorgu Değerlendirici
    const AGG_RE = /^(COUNT|SUM|AVG|MIN|MAX)\s*\(([\s\S]*)\)$/i;

    function splitArgs(raw) {
        const inner = raw.trim();
        return inner ? splitTopLevel(inner, ',') : [];
    }

    function hasAggregate(expr) {
        let dp = 0, q = null;
        for (let i = 0; i < expr.length; i++) {
            const ch = expr[i];
            if (q) { if (ch === q) { if (q === "'" && expr[i + 1] === "'") { i++; continue; } q = null; } continue; }
            if (ch === "'" || ch === '"') { q = ch; continue; }
            if (ch === '(') dp++;
            else if (ch === ')') dp--;
            else if (dp === 0 && (i === 0 || !/\w/.test(expr[i - 1]))) {
                const m = expr.slice(i).match(/^(?:COUNT|SUM|AVG|MIN|MAX)\s*\(/i);
                if (m) {
                    let j = i + m[0].length, d2 = 1, q2 = null;
                    while (j < expr.length && d2 > 0) {
                        if (q2) { if (expr[j] === q2) { if (q2 === "'" && expr[j + 1] === "'") { j++; } else q2 = null; } j++; continue; }
                        if (expr[j] === "'" || expr[j] === '"') { q2 = expr[j]; j++; continue; }
                        if (expr[j] === '(') d2++;
                        else if (expr[j] === ')') d2--;
                        j++;
                    }
                    const after = expr.slice(j).trim();
                    if (!/^OVER\b/i.test(after)) return true;
                }
            }
        }
        return false;
    }

    function resolveCol(ident, rowObj, aliasesMap, groupRows) {
        const raw = ident.trim();
        if (raw.includes('.')) {
            const pts = raw.split('.');
            const tblAlias = stripIdent(pts[0]);
            const colName = stripIdent(pts[1]);
            if (aliasesMap && aliasesMap[tblAlias]) {
                const key = `${tblAlias}.${colName}`;
                if (Object.prototype.hasOwnProperty.call(rowObj, key)) return rowObj[key];
                throw sqlErr(`ERROR: column ${tblAlias}.${colName} does not exist`);
            }
            if (rowObj && Object.prototype.hasOwnProperty.call(rowObj, `${tblAlias}.${colName}`)) {
                return rowObj[`${tblAlias}.${colName}`];
            }
            throw sqlErr(`ERROR: missing FROM-clause entry for table "${tblAlias}"`);
        }
        const colName = stripIdent(raw);
        if (rowObj && Object.prototype.hasOwnProperty.call(rowObj, `__plain_${colName}`)) {
            return rowObj[`__plain_${colName}`];
        }
        if (rowObj && Object.prototype.hasOwnProperty.call(rowObj, colName)) {
            return rowObj[colName];
        }
        // Tekil niteliksiz sütun ara
        if (rowObj) {
            const matches = Object.keys(rowObj).filter(k => !k.startsWith('__') && k.endsWith('.' + colName));
            if (matches.length === 1) return rowObj[matches[0]];
            if (matches.length > 1) throw sqlErr(`ERROR: column reference "${colName}" is ambiguous`);
        }
        throw sqlErr(`ERROR: column "${colName}" does not exist`);
    }

    function evalSqlExpr(rawExpr, rowCtx, ctes, groupRows) {
        const expr = unwrapParens(rawExpr);
        if (!expr) return null;

        // Literaller
        if (/^NULL$/i.test(expr)) return null;
        if (/^TRUE$/i.test(expr)) return true;
        if (/^FALSE$/i.test(expr)) return false;
        if (expr.startsWith("'") && expr.endsWith("'")) {
            let isOnlyLit = true, q = null;
            for (let i = 0; i < expr.length; i++) {
                if (q) {
                    if (expr[i] === "'") {
                        if (expr[i + 1] === "'") { i++; continue; }
                        if (i < expr.length - 1) { isOnlyLit = false; break; }
                        q = null;
                    }
                } else if (expr[i] === "'") q = "'";
            }
            if (isOnlyLit) return expr.slice(1, -1).replace(/''/g, "'");
        }
        if (/^[+-]?\d+(?:\.\d+)?$/.test(expr)) return Number(expr);

        // CASE ... END
        if (/^CASE\b/i.test(expr) && /\bEND$/i.test(expr)) {
            const inner = expr.slice(4, -3).trim();
            const firstWhen = findTopKeyword(inner, ['WHEN']);
            if (!firstWhen) throw sqlErr('ERROR: syntax error inside CASE expression');
            const switchBase = firstWhen.idx > 0 ? evalSqlExpr(inner.slice(0, firstWhen.idx), rowCtx, ctes, groupRows) : null;
            const hasSwitch = firstWhen.idx > 0;
            let rest = inner.slice(firstWhen.idx).trim();
            while (/^WHEN\b/i.test(rest)) {
                rest = rest.slice(4).trim();
                const thenHit = findTopKeyword(rest, ['THEN']);
                if (!thenHit) throw sqlErr('ERROR: syntax error: expected THEN in CASE');
                const condExpr = rest.slice(0, thenHit.idx).trim();
                rest = rest.slice(thenHit.idx + thenHit.len).trim();
                const nextHit = findTopKeyword(rest, ['WHEN', 'ELSE']);
                const resExpr = nextHit ? rest.slice(0, nextHit.idx).trim() : rest;
                const matched = hasSwitch
                    ? (switchBase !== null && evalSqlExpr(condExpr, rowCtx, ctes, groupRows) === switchBase)
                    : Boolean(evalSqlExpr(condExpr, rowCtx, ctes, groupRows));
                if (matched) return evalSqlExpr(resExpr, rowCtx, ctes, groupRows);
                if (!nextHit) return null;
                if (nextHit.kw === 'ELSE') {
                    return evalSqlExpr(rest.slice(nextHit.idx + nextHit.len).trim(), rowCtx, ctes, groupRows);
                }
                rest = rest.slice(nextHit.idx).trim();
            }
            return null;
        }

        // Mantıksal: OR -> AND -> NOT
        const orHit = findTopKeyword(expr, ['OR']);
        if (orHit) {
            const l = evalSqlExpr(expr.slice(0, orHit.idx), rowCtx, ctes, groupRows);
            const r = evalSqlExpr(expr.slice(orHit.idx + orHit.len), rowCtx, ctes, groupRows);
            if (l === true || r === true) return true;
            if (l === null || r === null) return null;
            return false;
        }
        const andHit = findTopKeyword(expr, ['AND']);
        if (andHit) {
            const l = evalSqlExpr(expr.slice(0, andHit.idx), rowCtx, ctes, groupRows);
            const r = evalSqlExpr(expr.slice(andHit.idx + andHit.len), rowCtx, ctes, groupRows);
            if (l === false || r === false) return false;
            if (l === null || r === null) return null;
            return Boolean(l) && Boolean(r);
        }
        if (/^NOT\b/i.test(expr) && !/^NOT\s+(?:EXISTS|NULL)\b/i.test(expr)) {
            const v = evalSqlExpr(expr.slice(3), rowCtx, ctes, groupRows);
            return v === null ? null : !Boolean(v);
        }

        // IS NOT NULL / IS NULL / IS TRUE / IS FALSE
        const isNullHit = findTopKeyword(expr, ['IS NOT NULL', 'IS NULL', 'IS TRUE', 'IS FALSE']);
        if (isNullHit) {
            const val = evalSqlExpr(expr.slice(0, isNullHit.idx), rowCtx, ctes, groupRows);
            if (isNullHit.kw === 'IS NULL') return val === null || val === undefined;
            if (isNullHit.kw === 'IS NOT NULL') return val !== null && val !== undefined;
            if (isNullHit.kw === 'IS TRUE') return val === true;
            return val === false;
        }

        // EXISTS / NOT EXISTS
        const exM = expr.match(/^(NOT\s+)?EXISTS\s*\(([\s\S]+)\)$/i);
        if (exM) {
            const subRes = executeSelectQuery(exM[2].trim(), ctes, rowCtx);
            const hasRows = subRes.rows.length > 0;
            return exM[1] ? !hasRows : hasRows;
        }

        // BETWEEN / NOT BETWEEN (dikkat: AND kendi içinde olur!)
        {
            const btwHit = findTopKeyword(expr, ['NOT BETWEEN', 'BETWEEN']);
            if (btwHit) {
                const lhs = evalSqlExpr(expr.slice(0, btwHit.idx), rowCtx, ctes, groupRows);
                const rhs = expr.slice(btwHit.idx + btwHit.len).trim();
                const sepAnd = findTopKeyword(rhs, ['AND']);
                if (sepAnd) {
                    const lo = evalSqlExpr(rhs.slice(0, sepAnd.idx), rowCtx, ctes, groupRows);
                    const hi = evalSqlExpr(rhs.slice(sepAnd.idx + sepAnd.len), rowCtx, ctes, groupRows);
                    if (lhs === null || lo === null || hi === null) return null;
                    const inside = lhs >= lo && lhs <= hi;
                    return btwHit.kw === 'NOT BETWEEN' ? !inside : inside;
                }
            }
        }

        // IN / NOT IN
        const inHit = findTopKeyword(expr, ['NOT IN', 'IN']);
        if (inHit) {
            const lhs = evalSqlExpr(expr.slice(0, inHit.idx), rowCtx, ctes, groupRows);
            const rhsRaw = expr.slice(inHit.idx + inHit.len).trim();
            if (rhsRaw.startsWith('(') && rhsRaw.endsWith(')')) {
                const inner = rhsRaw.slice(1, -1).trim();
                let list = [];
                if (/^(?:SELECT|WITH)\b/i.test(inner)) {
                    const subRes = executeSelectQuery(inner, ctes, rowCtx);
                    const col0 = subRes.columns[0];
                    list = subRes.rows.map(r => r[col0]);
                } else {
                    list = splitTopLevel(inner, ',').map(x => evalSqlExpr(x, rowCtx, ctes, groupRows));
                }
                if (lhs === null) return null;
                if (inHit.kw === 'NOT IN') {
                    if (list.some(v => v === null)) return false;
                    return !list.includes(lhs);
                }
                return list.includes(lhs);
            }
        }

        // LIKE / NOT LIKE / ILIKE / NOT ILIKE
        const likeHit = findTopKeyword(expr, ['NOT ILIKE', 'NOT LIKE', 'ILIKE', 'LIKE']);
        if (likeHit) {
            const lhs = evalSqlExpr(expr.slice(0, likeHit.idx), rowCtx, ctes, groupRows);
            const pat = evalSqlExpr(expr.slice(likeHit.idx + likeHit.len), rowCtx, ctes, groupRows);
            if (lhs === null || pat === null) return null;
            const isI = likeHit.kw.includes('ILIKE');
            const sL = isI ? String(lhs).toLocaleLowerCase('tr-TR') : String(lhs);
            const sP = isI ? String(pat).toLocaleLowerCase('tr-TR') : String(pat);
            const matched = likeToRegex(sP, false).test(sL);
            return likeHit.kw.startsWith('NOT') ? !matched : matched;
        }

        // Karşılaştırma: =, !=, <>, <=, >=, <, >
        const cmpHit = findTopOperator(expr, ['<=', '>=', '<>', '!=', '=', '<', '>']);
        if (cmpHit) {
            const l = evalSqlExpr(expr.slice(0, cmpHit.idx), rowCtx, ctes, groupRows);
            const r = evalSqlExpr(expr.slice(cmpHit.idx + cmpHit.len), rowCtx, ctes, groupRows);
            if (l === null || l === undefined || r === null || r === undefined) return null;
            if (cmpHit.op === '=') return l === r;
            if (cmpHit.op === '!=' || cmpHit.op === '<>') return l !== r;
            if (cmpHit.op === '<') return l < r;
            if (cmpHit.op === '<=') return l <= r;
            if (cmpHit.op === '>') return l > r;
            if (cmpHit.op === '>=') return l >= r;
        }

        // String birleştirme ||
        const catHit = findTopOperator(expr, ['||'], true);
        if (catHit) {
            const l = evalSqlExpr(expr.slice(0, catHit.idx), rowCtx, ctes, groupRows);
            const r = evalSqlExpr(expr.slice(catHit.idx + 2), rowCtx, ctes, groupRows);
            if (l === null || r === null) return null;
            return String(l) + String(r);
        }

        // Toplama / Çıkarma
        const addHit = findTopOperator(expr, ['+', '-'], true);
        if (addHit) {
            const l = evalSqlExpr(expr.slice(0, addHit.idx), rowCtx, ctes, groupRows);
            const r = evalSqlExpr(expr.slice(addHit.idx + 1), rowCtx, ctes, groupRows);
            if (l === null || r === null) return null;
            return cleanNum(addHit.op === '+' ? Number(l) + Number(r) : Number(l) - Number(r));
        }

        // Çarpma / Bölme / Mod
        const mulHit = findTopOperator(expr, ['*', '/', '%'], true);
        if (mulHit) {
            const l = evalSqlExpr(expr.slice(0, mulHit.idx), rowCtx, ctes, groupRows);
            const r = evalSqlExpr(expr.slice(mulHit.idx + 1), rowCtx, ctes, groupRows);
            if (l === null || r === null) return null;
            if (mulHit.op === '*') return cleanNum(Number(l) * Number(r));
            if (Number(r) === 0) throw sqlErr('ERROR: division by zero');
            if (mulHit.op === '/') return cleanNum(Number(l) / Number(r));
            return Number(l) % Number(r);
        }

        // Tekli eksi
        if (expr.startsWith('-')) {
            const v = evalSqlExpr(expr.slice(1), rowCtx, ctes, groupRows);
            return v === null ? null : -Number(v);
        }

        // PostgreSQL :: cast (expr::INT, expr::TEXT)
        const pgCastM = expr.match(/^([\s\S]+)::\s*([A-Za-z]+)$/);
        if (pgCastM) {
            const val = evalSqlExpr(pgCastM[1], rowCtx, ctes, groupRows);
            return applyCast(val, pgCastM[2]);
        }

        // Skaler Alt Sorgu: (SELECT ...) veya unwrapParens sonrası SELECT ...
        if (/^(?:SELECT|WITH)\b/i.test(expr)) {
            const subRes = executeSelectQuery(expr, ctes, rowCtx);
            if (subRes.rows.length === 0) return null;
            if (subRes.rows.length > 1) throw sqlErr('ERROR: more than one row returned by a subquery used as an expression');
            return subRes.rows[0][subRes.columns[0]];
        }

        // CAST(x AS type)
        const castM = expr.match(/^CAST\s*\(\s*([\s\S]+?)\s+AS\s+([A-Za-z]+(?:\(\d+(?:,\d+)?\))?)\s*\)$/i);
        if (castM) {
            return applyCast(evalSqlExpr(castM[1], rowCtx, ctes, groupRows), castM[2]);
        }

        // Toplama Fonksiyonları (COUNT, SUM, AVG, MIN, MAX)
        const aggM = expr.match(AGG_RE);
        if (aggM && groupRows) {
            const fn = aggM[1].toUpperCase();
            let arg = aggM[2].trim();
            let isDist = false;
            if (/^DISTINCT\s+/i.test(arg)) { isDist = true; arg = arg.replace(/^DISTINCT\s+/i, '').trim(); }
            if (fn === 'COUNT' && arg === '*') return groupRows.length;
            let vals = groupRows.map(gr => evalSqlExpr(arg, gr, ctes, null)).filter(v => v !== null && v !== undefined);
            if (isDist) vals = [...new Set(vals)];
            if (fn === 'COUNT') return vals.length;
            if (vals.length === 0) return null;
            if (fn === 'SUM') return cleanNum(vals.reduce((a, b) => a + Number(b), 0));
            if (fn === 'AVG') return cleanNum(vals.reduce((a, b) => a + Number(b), 0) / vals.length);
            if (fn === 'MIN') return vals.reduce((a, b) => (a < b ? a : b));
            if (fn === 'MAX') return vals.reduce((a, b) => (a > b ? a : b));
        }

        // Skaler Fonksiyon Çağrısı
        const fnM = expr.match(/^([A-Za-z_]\w*)\s*\(([\s\S]*)\)$/);
        if (fnM) {
            const fname = fnM[1].toUpperCase();
            const args = splitArgs(fnM[2]).map(a => evalSqlExpr(a, rowCtx, ctes, groupRows));
            if (fname === 'UPPER') return args[0] === null ? null : String(args[0]).toLocaleUpperCase('tr-TR');
            if (fname === 'LOWER') return args[0] === null ? null : String(args[0]).toLocaleLowerCase('tr-TR');
            if (fname === 'LENGTH' || fname === 'CHAR_LENGTH') return args[0] === null ? null : String(args[0]).length;
            if (fname === 'TRIM') return args[0] === null ? null : String(args[0]).trim();
            if (fname === 'CONCAT') return args.map(x => (x === null || x === undefined) ? '' : String(x)).join('');
            if (fname === 'REPLACE') return args[0] === null ? null : String(args[0]).split(String(args[1] ?? '')).join(String(args[2] ?? ''));
            if (fname === 'SUBSTRING' || fname === 'SUBSTR') {
                if (args[0] === null) return null;
                const pos = Math.max(0, Number(args[1] || 1) - 1);
                return args.length >= 3 ? String(args[0]).substr(pos, Number(args[2])) : String(args[0]).substr(pos);
            }
            if (fname === 'COALESCE') {
                for (const a of args) { if (a !== null && a !== undefined) return a; }
                return null;
            }
            if (fname === 'NULLIF') return args[0] === args[1] ? null : args[0];
            if (fname === 'ABS') return args[0] === null ? null : Math.abs(Number(args[0]));
            if (fname === 'FLOOR') return args[0] === null ? null : Math.floor(Number(args[0]));
            if (fname === 'CEIL' || fname === 'CEILING') return args[0] === null ? null : Math.ceil(Number(args[0]));
            if (fname === 'ROUND') {
                if (args[0] === null) return null;
                const dec = args.length > 1 ? Math.max(0, Number(args[1])) : 0;
                const mul = Math.pow(10, dec);
                return Math.round(Number(args[0]) * mul) / mul;
            }
            throw sqlErr(`ERROR: function ${fnM[1]}(...) does not exist`);
        }

        // Sütun başvurusu
        if (/^(?:[A-Za-z_][\w]*|"[^"]+")(?:\.(?:[A-Za-z_][\w]*|"[^"]+"))?$/.test(expr)) {
            return resolveCol(expr, rowCtx, null, groupRows);
        }

        throw sqlErr(`ERROR: syntax error at or near "${expr.slice(0, 24)}"`);
    }

    function applyCast(val, targetTypeRaw) {
        if (val === null || val === undefined) return null;
        const t = targetTypeRaw.toUpperCase();
        if (/^(?:INT|INTEGER|BIGINT|SMALLINT|NUMERIC|DECIMAL|REAL|FLOAT)/.test(t)) {
            const n = Number(val);
            if (isNaN(n)) throw sqlErr(`ERROR: invalid input syntax for type ${targetTypeRaw}: "${val}"`);
            return /^(?:INT|INTEGER|BIGINT|SMALLINT)/.test(t) ? Math.trunc(n) : cleanNum(n);
        }
        if (/^(?:TEXT|VARCHAR|CHAR)/.test(t)) return String(val);
        if (/^BOOL/.test(t)) return Boolean(val) && val !== 'false' && val !== '0';
        return val;
    }

    // Tablo veya View veya CTE Çözümleme
    function resolveRelation(name, ctes) {
        const key = stripIdent(name);
        if (ctes && Object.prototype.hasOwnProperty.call(ctes, key)) {
            return ctes[key];
        }
        if (db.views[key]) {
            return executeSelectQuery(db.views[key], ctes);
        }
        if (db.tables[key]) {
            const t = db.tables[key];
            return {
                columns: t.columns.map(c => c.name),
                rows: t.rows.map(r => ({ ...r })),
                __tableRef: t
            };
        }
        throw sqlErr(`ERROR: relation "${key}" does not exist`);
    }

    // SELECT / WITH / UNION Motoru
    function executeSelectQuery(rawQuery, parentCtes = {}, outerRow = null) {
        let q = unwrapParens(rawQuery.trim());
        const ctes = { ...parentCtes };

        // 1. WITH (CTE) çözümleme
        if (/^WITH\b/i.test(q)) {
            let rest = q.slice(4).trim();
            while (true) {
                const cteHdr = rest.match(/^([A-Za-z_]\w*)\s+AS\s*\(/i);
                if (!cteHdr) throw sqlErr('ERROR: syntax error in WITH clause');
                const openIdx = cteHdr[0].length - 1;
                let dp = 0, qt = null, closeIdx = -1;
                for (let k = openIdx; k < rest.length; k++) {
                    const c = rest[k];
                    if (qt) { if (c === qt) { if (qt === "'" && rest[k + 1] === "'") { k++; continue; } qt = null; } continue; }
                    if (c === "'" || c === '"') { qt = c; continue; }
                    if (c === '(') dp++;
                    else if (c === ')') { dp--; if (dp === 0) { closeIdx = k; break; } }
                }
                if (closeIdx === -1) throw sqlErr('ERROR: unbalanced parentheses in CTE');
                const cteName = stripIdent(cteHdr[1]);
                const cteBody = rest.slice(openIdx + 1, closeIdx).trim();
                ctes[cteName] = executeSelectQuery(cteBody, ctes);
                rest = rest.slice(closeIdx + 1).trim();
                if (rest.startsWith(',')) { rest = rest.slice(1).trim(); continue; }
                q = rest;
                break;
            }
        }

        // 2. UNION / UNION ALL kontrolü
        const unionHit = findTopKeyword(q, ['UNION ALL', 'UNION']);
        if (unionHit) {
            const leftQ = q.slice(0, unionHit.idx).trim();
            const rightQ = q.slice(unionHit.idx + unionHit.len).trim();
            // Sonda genel ORDER BY / LIMIT varsa ayır
            const resL = executeSelectQuery(leftQ, ctes);
            const resR = executeSelectQuery(rightQ, ctes);
            if (resL.columns.length !== resR.columns.length) {
                throw sqlErr(`ERROR: each UNION query must have the same number of columns (${resL.columns.length} vs ${resR.columns.length})`);
            }
            const cols = resL.columns;
            const normRows = resR.rows.map(rr => {
                const o = {};
                cols.forEach((cn, idx) => { o[cn] = rr[resR.columns[idx]]; });
                return o;
            });
            let combined = [...resL.rows, ...normRows];
            if (unionHit.kw === 'UNION') {
                const seen = new Set();
                combined = combined.filter(r => {
                    const key = JSON.stringify(cols.map(c => r[c]));
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                });
            }
            return { columns: cols, rows: combined };
        }

        if (!/^SELECT\b/i.test(q)) {
            throw sqlErr(`ERROR: syntax error at or near "${q.split(/\s+/)[0] || ''}"`);
        }

        // 3. Ana SELECT cümlesini bölmelere ayır (sıra denetimiyle)
        const clauseOrder = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET'];
        const hits = [];
        {
            let pos = 0;
            const scanOrder = ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET'];
            let dp = 0, qt = null;
            const up = q.toUpperCase();
            for (let i = 0; i < q.length; i++) {
                const ch = q[i];
                if (qt) { if (ch === qt) { if (qt === "'" && q[i + 1] === "'") { i++; continue; } qt = null; } continue; }
                if (ch === "'" || ch === '"') { qt = ch; continue; }
                if (ch === '(') { dp++; continue; }
                if (ch === ')') { dp--; continue; }
                if (dp !== 0) continue;
                for (const kw of scanOrder) {
                    const re = new RegExp('^' + kw.replace(/\s+/g, '\\s+') + '\\b', 'i');
                    if (i > 0 && /[\s)]/.test(q[i - 1]) && re.test(up.slice(i))) {
                        // BETWEEN ... AND içindeki bir şey değil, ama CASE ... END?
                        const m = up.slice(i).match(re);
                        hits.push({ kw, idx: i, len: m[0].length });
                        i += m[0].length - 1;
                        break;
                    }
                }
            }
            // Sıra kontrolü (ör: WHERE ORDER BY sonrasında olamaz)
            for (let k = 1; k < hits.length; k++) {
                if (clauseOrder.indexOf(hits[k].kw) <= clauseOrder.indexOf(hits[k - 1].kw)) {
                    throw sqlErr(`ERROR: syntax error at or near "${hits[k].kw}"`);
                }
            }
        }

        const getClause = (kw) => {
            const hi = hits.findIndex(h => h.kw === kw);
            if (hi === -1) return null;
            const start = hits[hi].idx + hits[hi].len;
            const end = hi + 1 < hits.length ? hits[hi + 1].idx : q.length;
            return q.slice(start, end).trim();
        };

        const selEnd = hits.length > 0 ? hits[0].idx : q.length;
        let selClause = q.slice(6, selEnd).trim();
        let isDistinct = false;
        if (/^DISTINCT\b/i.test(selClause)) {
            isDistinct = true;
            selClause = selClause.slice(8).trim();
        }
        const fromClause = getClause('FROM');
        const whereClause = getClause('WHERE');
        const groupByClause = getClause('GROUP BY');
        const havingClause = getClause('HAVING');
        const orderByClause = getClause('ORDER BY');
        const limitClause = getClause('LIMIT');
        const offsetClause = getClause('OFFSET');

        // 4. FROM & JOIN çözümleme
        let workingRows = [{}];
        const sourcesMeta = [];

        if (fromClause) {
            const joinRe = /\b(INNER\s+JOIN|LEFT\s+(?:OUTER\s+)?JOIN|RIGHT\s+(?:OUTER\s+)?JOIN|FULL\s+(?:OUTER\s+)?JOIN|CROSS\s+JOIN|JOIN)\b/gi;
            // Üst düzey JOIN noktalarını bul
            const joinPoints = [];
            let dp = 0, qt = null;
            for (let i = 0; i < fromClause.length; i++) {
                const ch = fromClause[i];
                if (qt) { if (ch === qt) { if (qt === "'" && fromClause[i + 1] === "'") { i++; continue; } qt = null; } continue; }
                if (ch === "'" || ch === '"') { qt = ch; continue; }
                if (ch === '(') dp++; else if (ch === ')') dp--;
                else if (dp === 0 && (i === 0 || /[\s)]/.test(fromClause[i - 1]))) {
                    const jm = fromClause.slice(i).match(/^(INNER\s+JOIN|LEFT\s+(?:OUTER\s+)?JOIN|RIGHT\s+(?:OUTER\s+)?JOIN|FULL\s+(?:OUTER\s+)?JOIN|CROSS\s+JOIN|JOIN)\b/i);
                    if (jm) {
                        joinPoints.push({ type: jm[1].toUpperCase().replace(/\s+/g, ' '), idx: i, len: jm[0].length });
                        i += jm[0].length - 1;
                    }
                }
            }

            const parseTableRef = (refRaw) => {
                const s = refRaw.trim();
                const m = s.match(/^([A-Za-z_]\w*|"[^"]+")(?:\s+(?:AS\s+)?([A-Za-z_]\w*|"[^"]+"))?$/i);
                if (!m) throw sqlErr(`ERROR: syntax error in FROM clause near "${s}"`);
                const tName = stripIdent(m[1]);
                const alias = m[2] ? stripIdent(m[2]) : tName;
                const rel = resolveRelation(tName, ctes);
                return { tName, alias, rel };
            };

            const baseEnd = joinPoints.length > 0 ? joinPoints[0].idx : fromClause.length;
            const baseRef = parseTableRef(fromClause.slice(0, baseEnd));
            sourcesMeta.push(baseRef);
            workingRows = baseRef.rel.rows.map(r => {
                const nsRow = outerRow ? { ...outerRow } : {};
                baseRef.rel.columns.forEach(c => { nsRow[`${baseRef.alias}.${c}`] = r[c]; });
                return nsRow;
            });

            for (let ji = 0; ji < joinPoints.length; ji++) {
                const jp = joinPoints[ji];
                const jEnd = ji + 1 < joinPoints.length ? joinPoints[ji + 1].idx : fromClause.length;
                const chunk = fromClause.slice(jp.idx + jp.len, jEnd).trim();
                const onHit = jp.type === 'CROSS JOIN' ? null : findTopKeyword(chunk, ['ON']);
                if (jp.type !== 'CROSS JOIN' && !onHit) throw sqlErr(`ERROR: syntax error: ${jp.type} requires ON condition`);
                const tblPart = onHit ? chunk.slice(0, onHit.idx).trim() : chunk;
                const onExpr = onHit ? chunk.slice(onHit.idx + onHit.len).trim() : null;
                const jRef = parseTableRef(tblPart);
                sourcesMeta.push(jRef);

                const rightRows = jRef.rel.rows.map(r => {
                    const o = {};
                    jRef.rel.columns.forEach(c => { o[`${jRef.alias}.${c}`] = r[c]; });
                    return o;
                });
                const nullRight = () => {
                    const o = {};
                    jRef.rel.columns.forEach(c => { o[`${jRef.alias}.${c}`] = null; });
                    return o;
                };
                const nullLeft = () => {
                    const o = {};
                    sourcesMeta.slice(0, -1).forEach(prev => prev.rel.columns.forEach(c => { o[`${prev.alias}.${c}`] = null; }));
                    return o;
                };

                const nextRows = [];
                const rightMatched = new Array(rightRows.length).fill(false);

                for (const lRow of workingRows) {
                    let anyRightMatch = false;
                    for (let ri = 0; ri < rightRows.length; ri++) {
                        const merged = { ...lRow, ...rightRows[ri] };
                        const ok = jp.type === 'CROSS JOIN' ? true : Boolean(evalSqlExpr(onExpr, merged, ctes, null));
                        if (ok) {
                            nextRows.push(merged);
                            anyRightMatch = true;
                            rightMatched[ri] = true;
                        }
                    }
                    if (!anyRightMatch && (jp.type.startsWith('LEFT') || jp.type.startsWith('FULL'))) {
                        nextRows.push({ ...lRow, ...nullRight() });
                    }
                }
                if (jp.type.startsWith('RIGHT') || jp.type.startsWith('FULL')) {
                    for (let ri = 0; ri < rightRows.length; ri++) {
                        if (!rightMatched[ri]) nextRows.push({ ...nullLeft(), ...rightRows[ri] });
                    }
                }
                workingRows = nextRows;
            }
        }

        // 5. WHERE Filtreleme
        if (whereClause) {
            workingRows = workingRows.filter(r => Boolean(evalSqlExpr(whereClause, r, ctes, null)));
        }

        // 6. SELECT Kalemlerini Ayrıştır
        const rawItems = splitTopLevel(selClause, ',');
        const selectItems = [];
        rawItems.forEach(item => {
            const s = item.trim();
            // AS takma adı ayır
            let exprPart = s, alias = null;
            const asHit = findTopKeyword(s, ['AS'], true);
            if (asHit) {
                exprPart = s.slice(0, asHit.idx).trim();
                alias = stripIdent(s.slice(asHit.idx + asHit.len).trim());
            }

            if (exprPart === '*') {
                if (sourcesMeta.length === 0) throw sqlErr('ERROR: SELECT * with no tables specified is not valid');
                sourcesMeta.forEach(sm => sm.rel.columns.forEach(c => selectItems.push({ expr: `${sm.alias}.${c}`, colName: c })));
                return;
            }
            const tStarM = exprPart.match(/^([A-Za-z_]\w*)\.\*$/);
            if (tStarM) {
                const ta = stripIdent(tStarM[1]);
                const sm = sourcesMeta.find(x => x.alias === ta);
                if (!sm) throw sqlErr(`ERROR: missing FROM-clause entry for table "${ta}"`);
                sm.rel.columns.forEach(c => selectItems.push({ expr: `${sm.alias}.${c}`, colName: c }));
                return;
            }

            // Pencere fonksiyonu: FN(...) OVER (...)
            const overHit = findTopKeyword(exprPart, ['OVER']);
            if (overHit) {
                const fnPart = exprPart.slice(0, overHit.idx).trim();
                const overSpecRaw = unwrapParens(exprPart.slice(overHit.idx + overHit.len).trim());
                const fnMatch = fnPart.match(/^([A-Za-z_]\w*)\s*\(([\s\S]*)\)$/);
                if (!fnMatch) throw sqlErr(`ERROR: invalid window function syntax near "${exprPart}"`);
                selectItems.push({
                    isWindow: true,
                    winFn: fnMatch[1].toUpperCase(),
                    winArgs: splitArgs(fnMatch[2]),
                    overSpec: overSpecRaw,
                    colName: alias || fnMatch[1].toLowerCase()
                });
                return;
            }

            let colName = alias;
            if (!colName) {
                if (/^[A-Za-z_]\w*\.[A-Za-z_]\w*$/.test(exprPart)) colName = stripIdent(exprPart.split('.')[1]);
                else if (/^[A-Za-z_]\w*$/.test(exprPart)) colName = stripIdent(exprPart);
                else {
                    const fm = exprPart.match(/^([A-Za-z_]\w*)\s*\(/);
                    colName = fm ? fm[1].toLowerCase() : '?column?';
                }
            }
            selectItems.push({ expr: exprPart, colName });
        });

        const hasAggSelect = selectItems.some(si => !si.isWindow && si.expr && hasAggregate(si.expr));
        let outRows = [];

        // 7. GROUP BY / AGGREGATE + HAVING
        if (groupByClause || hasAggSelect) {
            const gExprs = groupByClause ? splitTopLevel(groupByClause, ',') : [];
            const groupsMap = new Map();
            if (workingRows.length === 0 && !groupByClause) {
                groupsMap.set('__all__', []);
            } else {
                workingRows.forEach(r => {
                    const gKeyVals = gExprs.map(ge => evalSqlExpr(ge, r, ctes, null));
                    const gKey = JSON.stringify(gKeyVals);
                    if (!groupsMap.has(gKey)) groupsMap.set(gKey, []);
                    groupsMap.get(gKey).push(r);
                });
            }

            for (const gRows of groupsMap.values()) {
                const repRow = gRows[0] || {};
                if (havingClause) {
                    if (!Boolean(evalSqlExpr(havingClause, repRow, ctes, gRows))) continue;
                }
                const projected = {};
                selectItems.forEach((si, idx) => {
                    const key = si.colName;
                    projected[key] = evalSqlExpr(si.expr, repRow, ctes, gRows);
                });
                projected.__grpRows = gRows;
                projected.__repRow = repRow;
                outRows.push(projected);
            }
        } else {
            // Pencere fonksiyonları varsa önce workingRows üzerinde hesapla
            const hasWin = selectItems.some(si => si.isWindow);
            const winResults = new Map(); // selectIdx -> array by row index

            if (hasWin) {
                selectItems.forEach((si, sIdx) => {
                    if (!si.isWindow) return;
                    const partHit = findTopKeyword(si.overSpec, ['PARTITION BY']);
                    const ordHit = findTopKeyword(si.overSpec, ['ORDER BY']);
                    const partExprs = partHit ? splitTopLevel(si.overSpec.slice(partHit.idx + partHit.len, ordHit ? ordHit.idx : si.overSpec.length).trim(), ',') : [];
                    const ordExprs = ordHit ? splitTopLevel(si.overSpec.slice(ordHit.idx + ordHit.len).trim(), ',') : [];

                    const resArr = new Array(workingRows.length).fill(null);
                    const buckets = new Map();
                    workingRows.forEach((r, ri) => {
                        const pk = JSON.stringify(partExprs.map(pe => evalSqlExpr(pe, r, ctes, null)));
                        if (!buckets.has(pk)) buckets.set(pk, []);
                        buckets.get(pk).push({ row: r, idx: ri });
                    });

                    const parseOrderSpecs = (specs) => specs.map(os => {
                        const descM = os.match(/\s+(ASC|DESC)(?:\s+NULLS\s+(FIRST|LAST))?$/i);
                        const dir = descM && descM[1].toUpperCase() === 'DESC' ? -1 : 1;
                        const cleanExpr = descM ? os.slice(0, descM.index).trim() : os.trim();
                        return { expr: cleanExpr, dir };
                    });
                    const ordSpecs = parseOrderSpecs(ordExprs);

                    for (const bucket of buckets.values()) {
                        if (ordSpecs.length > 0) {
                            bucket.sort((a, b) => {
                                for (const os of ordSpecs) {
                                    const va = evalSqlExpr(os.expr, a.row, ctes, null);
                                    const vb = evalSqlExpr(os.expr, b.row, ctes, null);
                                    if (va === vb) continue;
                                    if (va === null) return 1;
                                    if (vb === null) return -1;
                                    return (va < vb ? -1 : 1) * os.dir;
                                }
                                return 0;
                            });
                        }

                        if (si.winFn === 'ROW_NUMBER') {
                            bucket.forEach((b, k) => { resArr[b.idx] = k + 1; });
                        } else if (si.winFn === 'RANK' || si.winFn === 'DENSE_RANK') {
                            let dense = 0, prevKey = null;
                            bucket.forEach((b, k) => {
                                const curKey = JSON.stringify(ordSpecs.map(os => evalSqlExpr(os.expr, b.row, ctes, null)));
                                if (k === 0 || curKey !== prevKey) {
                                    dense++;
                                    resArr[b.idx] = si.winFn === 'RANK' ? (k + 1) : dense;
                                } else {
                                    resArr[b.idx] = resArr[bucket[k - 1].idx];
                                }
                                prevKey = curKey;
                            });
                        } else if (si.winFn === 'LAG' || si.winFn === 'LEAD') {
                            const valExpr = si.winArgs[0] || 'NULL';
                            const offset = si.winArgs[1] ? Number(evalSqlExpr(si.winArgs[1], bucket[0].row, ctes, null)) : 1;
                            const defExpr = si.winArgs[2] || 'NULL';
                            bucket.forEach((b, k) => {
                                const targetK = si.winFn === 'LAG' ? k - offset : k + offset;
                                if (targetK >= 0 && targetK < bucket.length) {
                                    resArr[b.idx] = evalSqlExpr(valExpr, bucket[targetK].row, ctes, null);
                                } else {
                                    resArr[b.idx] = evalSqlExpr(defExpr, b.row, ctes, null);
                                }
                            });
                        } else if (si.winFn === 'SUM' || si.winFn === 'AVG' || si.winFn === 'COUNT') {
                            const valExpr = si.winArgs[0] || '*';
                            if (ordSpecs.length > 0 && si.winFn === 'SUM') {
                                // Kümülatif running sum
                                let running = 0;
                                bucket.forEach(b => {
                                    const v = evalSqlExpr(valExpr, b.row, ctes, null);
                                    if (v !== null) running = cleanNum(running + Number(v));
                                    resArr[b.idx] = running;
                                });
                            } else {
                                const allVals = bucket.map(b => valExpr === '*' ? 1 : evalSqlExpr(valExpr, b.row, ctes, null)).filter(v => v !== null);
                                let aggV = null;
                                if (si.winFn === 'COUNT') aggV = allVals.length;
                                else if (si.winFn === 'SUM') aggV = allVals.length ? cleanNum(allVals.reduce((x, y) => x + Number(y), 0)) : null;
                                else if (si.winFn === 'AVG') aggV = allVals.length ? cleanNum(allVals.reduce((x, y) => x + Number(y), 0) / allVals.length) : null;
                                bucket.forEach(b => { resArr[b.idx] = aggV; });
                            }
                        }
                    }
                    winResults.set(sIdx, resArr);
                });
            }

            outRows = workingRows.map((r, rIdx) => {
                const projected = { ...r };
                selectItems.forEach((si, sIdx) => {
                    const val = si.isWindow ? winResults.get(sIdx)[rIdx] : evalSqlExpr(si.expr, r, ctes, null);
                    projected[`__sel_${sIdx}`] = val;
                    projected[si.colName] = val;
                });
                return projected;
            });
        }

        // Sütun adlarını benzersizleştir ve ORDER BY destekli sıra hazırla
        const outCols = selectItems.map(si => si.colName);

        // 8. DISTINCT
        if (isDistinct) {
            const seen = new Set();
            outRows = outRows.filter(r => {
                const k = JSON.stringify(selectItems.map((si, idx) => (si.isWindow || Object.prototype.hasOwnProperty.call(r, `__sel_${idx}`)) ? r[`__sel_${idx}`] : r[si.colName]));
                if (seen.has(k)) return false;
                seen.add(k);
                return true;
            });
        }

        // 9. ORDER BY
        if (orderByClause) {
            const ordSpecs = splitTopLevel(orderByClause, ',').map(os => {
                const descM = os.match(/\s+(ASC|DESC)(?:\s+NULLS\s+(FIRST|LAST))?$/i);
                const dir = descM && descM[1].toUpperCase() === 'DESC' ? -1 : 1;
                const nullsPos = descM && descM[2] ? descM[2].toUpperCase() : (dir === -1 ? 'FIRST' : 'LAST');
                const cleanExpr = descM ? os.slice(0, descM.index).trim() : os.trim();
                return { expr: cleanExpr, dir, nullsPos };
            });

            outRows.sort((a, b) => {
                for (const os of ordSpecs) {
                    const evalOrd = (row) => {
                        if (/^[A-Za-z_]\w*$/.test(os.expr)) {
                            const k = stripIdent(os.expr);
                            if (Object.prototype.hasOwnProperty.call(row, k)) return row[k];
                        }
                        return evalSqlExpr(os.expr, row.__repRow || row, ctes, row.__grpRows || null);
                    };
                    const va = evalOrd(a), vb = evalOrd(b);
                    if (va === vb) continue;
                    if (va === null || va === undefined) return os.nullsPos === 'FIRST' ? -1 : 1;
                    if (vb === null || vb === undefined) return os.nullsPos === 'FIRST' ? 1 : -1;
                    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * os.dir;
                    return String(va).localeCompare(String(vb), 'tr') * os.dir;
                }
                return 0;
            });
        }

        // 10. OFFSET & LIMIT
        if (offsetClause) {
            const off = Math.max(0, Number(evalSqlExpr(offsetClause, {}, ctes, null)));
            outRows = outRows.slice(off);
        }
        if (limitClause) {
            const lim = Math.max(0, Number(evalSqlExpr(limitClause, {}, ctes, null)));
            outRows = outRows.slice(0, lim);
        }

        // Temiz projeksiyon nesneleri döndür
        const finalRows = outRows.map(r => {
            const obj = {};
            selectItems.forEach((si, idx) => {
                const v = Object.prototype.hasOwnProperty.call(r, `__sel_${idx}`) ? r[`__sel_${idx}`] : r[si.colName];
                obj[si.colName] = v === undefined ? null : v;
            });
            return obj;
        });

        return { columns: outCols, rows: finalRows };
    }

    // 5. Kısıt Denetimi (PRIMARY KEY, NOT NULL, UNIQUE, CHECK, FOREIGN KEY)
    function validateAndCommitRow(tblName, newRow, ignoreRowIdx = -1) {
        const tbl = db.tables[tblName];
        for (const col of tbl.columns) {
            const v = newRow[col.name];
            if (col.notNull && (v === null || v === undefined)) {
                throw sqlErr(`ERROR: null value in column "${col.name}" violates not-null constraint`);
            }
            if ((col.pk || col.unique) && v !== null && v !== undefined) {
                const dup = tbl.rows.some((r, ri) => ri !== ignoreRowIdx && r[col.name] === v);
                if (dup) {
                    const kind = col.pk ? 'primary key' : 'unique';
                    throw sqlErr(`ERROR: duplicate key value violates ${kind} constraint on "${col.name}"`);
                }
            }
            if (col.references && v !== null && v !== undefined) {
                const refTbl = db.tables[col.references.table];
                if (!refTbl || !refTbl.rows.some(rr => rr[col.references.col] === v)) {
                    throw sqlErr(`ERROR: insert or update on table "${tblName}" violates foreign key constraint on "${col.name}"`);
                }
            }
        }
        for (const chkExpr of (tbl.checks || [])) {
            const ok = evalSqlExpr(chkExpr, newRow, {}, null);
            if (ok === false) {
                throw sqlErr(`ERROR: new row for relation "${tblName}" violates check constraint (${chkExpr})`);
            }
        }
    }

    // 6. Tekil SQL İfade Yürütücüsü
    const resultTables = [];
    const statusLogs = [];

    function renderResultTableHtml(res) {
        const ths = res.columns.map(c => `<th style="text-align:left; padding:6px 12px; color:#38bdf8; border-bottom:1px solid rgba(56,189,248,0.28); font-weight:700;">${escapeHtml(c)}</th>`).join('');
        const trs = res.rows.map(r => {
            const tds = res.columns.map(c => {
                const val = r[c];
                const rawStr = formatCell(val);
                const clr = (val === null || val === undefined) ? '#94a3b8; font-style:italic' : (typeof val === 'number' ? '#22c55e' : (typeof val === 'boolean' ? '#f59e0b' : '#e2e8f0'));
                return `<td style="padding:5px 12px; color:${clr}; border-bottom:1px solid rgba(255,255,255,0.05);">${escapeHtml(rawStr)}</td>`;
            }).join('');
            return `<tr>${tds}</tr>`;
        }).join('');
        return `
            <div style="background:rgba(15,23,42,0.92); border:1px solid rgba(56,189,248,0.3); border-radius:8px; padding:8px 10px; margin:8px 0; overflow-x:auto;">
                <table style="border-collapse:collapse; width:100%; font-family:'Fira Code', monospace; font-size:12.5px;">
                    <thead><tr>${ths}</tr></thead>
                    <tbody>${trs}</tbody>
                </table>
                <div style="color:#94a3b8; font-size:11px; margin-top:6px; padding-top:4px; border-top:1px solid rgba(255,255,255,0.08);">
                    (${res.rows.length} row${res.rows.length === 1 ? '' : 's'})
                </div>
            </div>
        `;
    }

    function formatTableText(res) {
        const hdr = res.columns.join(' | ');
        if (res.rows.length === 0) return hdr;
        const lines = res.rows.map(r => res.columns.map(c => formatCell(r[c])).join(' | '));
        return [hdr, ...lines].join('\n');
    }

    function projectReturning(retClause, affectedRows) {
        if (!retClause) return null;
        const items = splitTopLevel(retClause, ',');
        const cols = [];
        const projRows = affectedRows.map((row, ri) => {
            const out = {};
            items.forEach(it => {
                if (it.trim() === '*') {
                    Object.keys(row).forEach(k => { if (ri === 0) cols.push(k); out[k] = row[k]; });
                } else {
                    const asH = findTopKeyword(it, ['AS'], true);
                    const exprP = asH ? it.slice(0, asH.idx).trim() : it.trim();
                    const cName = asH ? stripIdent(it.slice(asH.idx + asH.len).trim()) : stripIdent(exprP.split('.').pop());
                    if (ri === 0) cols.push(cName);
                    out[cName] = evalSqlExpr(exprP, row, {}, null);
                }
            });
            return out;
        });
        return { columns: cols, rows: projRows };
    }

    function execStatement(rawStmt) {
        const stmt = rawStmt.trim();
        if (!stmt) return;
        const up = stmt.toUpperCase();

        // TCL: BEGIN / COMMIT / ROLLBACK / SAVEPOINT
        if (/^BEGIN(?:\s+TRANSACTION)?$/i.test(stmt)) {
            txSnapshot = { tables: deepClone(db.tables), views: deepClone(db.views), indexes: deepClone(db.indexes) };
            statusLogs.push('BEGIN');
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">BEGIN</div>`;
            return;
        }
        if (/^COMMIT(?:\s+TRANSACTION)?$/i.test(stmt)) {
            txSnapshot = null;
            Object.keys(savepoints).forEach(k => delete savepoints[k]);
            statusLogs.push('COMMIT');
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">COMMIT</div>`;
            return;
        }
        const spM = stmt.match(/^SAVEPOINT\s+([A-Za-z_]\w*)$/i);
        if (spM) {
            savepoints[spM[1].toLowerCase()] = { tables: deepClone(db.tables), views: deepClone(db.views), indexes: deepClone(db.indexes) };
            statusLogs.push(`SAVEPOINT ${spM[1].toLowerCase()}`);
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">SAVEPOINT</div>`;
            return;
        }
        const rSpM = stmt.match(/^ROLLBACK\s+TO(?:\s+SAVEPOINT)?\s+([A-Za-z_]\w*)$/i);
        if (rSpM) {
            const snap = savepoints[rSpM[1].toLowerCase()];
            if (!snap) throw sqlErr(`ERROR: savepoint "${rSpM[1]}" does not exist`);
            db.tables = deepClone(snap.tables);
            db.views = deepClone(snap.views);
            db.indexes = deepClone(snap.indexes);
            statusLogs.push(`ROLLBACK TO ${rSpM[1].toLowerCase()}`);
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#fbbf24;">ROLLBACK TO SAVEPOINT</div>`;
            return;
        }
        if (/^ROLLBACK(?:\s+TRANSACTION)?$/i.test(stmt)) {
            if (txSnapshot) {
                db.tables = deepClone(txSnapshot.tables);
                db.views = deepClone(txSnapshot.views);
                db.indexes = deepClone(txSnapshot.indexes);
                txSnapshot = null;
            }
            statusLogs.push('ROLLBACK');
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#fbbf24;">ROLLBACK</div>`;
            return;
        }

        // SELECT / WITH
        if (/^(?:SELECT|WITH|\(\s*SELECT)\b/i.test(up)) {
            const res = executeSelectQuery(stmt, {});
            resultTables.push(res);
            outputConsole.innerHTML += renderResultTableHtml(res);
            return;
        }

        // EXPLAIN [ANALYZE] SELECT ...
        const expM = stmt.match(/^EXPLAIN(?:\s+ANALYZE)?\s+([\s\S]+)$/i);
        if (expM) {
            const innerSql = expM[1].trim();
            const tblM = innerSql.match(/\bFROM\s+([A-Za-z_]\w*)/i);
            const whereColM = innerSql.match(/\bWHERE\s+(?:[A-Za-z_]\w*\.)?([A-Za-z_]\w*)\s*=/i);
            const tName = tblM ? stripIdent(tblM[1]) : 'table';
            const wCol = whereColM ? stripIdent(whereColM[1]) : null;
            let planLine = `Seq Scan on ${tName}`;
            if (wCol) {
                const idxEntry = Object.entries(db.indexes).find(([, meta]) => meta.table === tName && meta.cols.includes(wCol));
                if (idxEntry) planLine = `Index Scan using ${idxEntry[0]} on ${tName}`;
            }
            const res = { columns: ['QUERY PLAN'], rows: [{ 'QUERY PLAN': planLine }] };
            resultTables.push(res);
            outputConsole.innerHTML += renderResultTableHtml(res);
            return;
        }

        // CREATE TABLE
        const ctM = stmt.match(/^CREATE\s+TABLE(?:\s+IF\s+NOT\s+EXISTS)?\s+([A-Za-z_]\w*|"[^"]+")\s*\(([\s\S]+)\)$/i);
        if (ctM) {
            const ifNot = /IF\s+NOT\s+EXISTS/i.test(stmt);
            const tName = stripIdent(ctM[1]);
            if (db.tables[tName]) {
                if (ifNot) { statusLogs.push('CREATE TABLE'); return; }
                throw sqlErr(`ERROR: relation "${tName}" already exists`);
            }
            const defs = splitTopLevel(ctM[2], ',');
            const columns = [];
            const checks = [];
            const seq = {};

            defs.forEach(def => {
                const d = def.trim();
                const tpkM = d.match(/^(?:CONSTRAINT\s+\w+\s+)?PRIMARY\s+KEY\s*\(([^)]+)\)$/i);
                if (tpkM) {
                    const pCols = splitTopLevel(tpkM[1], ',').map(stripIdent);
                    pCols.forEach(pc => {
                        const c = columns.find(x => x.name === pc);
                        if (c) { c.pk = true; c.notNull = true; }
                    });
                    return;
                }
                const tfkM = d.match(/^(?:CONSTRAINT\s+\w+\s+)?FOREIGN\s+KEY\s*\(([^)]+)\)\s+REFERENCES\s+([A-Za-z_]\w*)\s*\(([^)]+)\)/i);
                if (tfkM) {
                    const fc = stripIdent(tfkM[1]);
                    const c = columns.find(x => x.name === fc);
                    if (c) c.references = { table: stripIdent(tfkM[2]), col: stripIdent(tfkM[3]) };
                    return;
                }
                const tchkM = d.match(/^(?:CONSTRAINT\s+\w+\s+)?CHECK\s*\(([\s\S]+)\)$/i);
                if (tchkM) { checks.push(tchkM[1].trim()); return; }

                const cm = d.match(/^([A-Za-z_]\w*|"[^"]+")\s+([A-Za-z_]+(?:\([^)]+\))?)([\s\S]*)$/i);
                if (!cm) throw sqlErr(`ERROR: syntax error in CREATE TABLE column definition near "${d}"`);
                const cName = stripIdent(cm[1]);
                const cType = cm[2].toUpperCase();
                const restAttr = cm[3] || '';
                const isSerial = /^SERIAL/i.test(cType);
                const isPk = /\bPRIMARY\s+KEY\b/i.test(restAttr);
                const isNotNull = isPk || isSerial || /\bNOT\s+NULL\b/i.test(restAttr);
                const isUnique = /\bUNIQUE\b/i.test(restAttr);
                let defaultVal = undefined;
                const defM = restAttr.match(/\bDEFAULT\s+('[^']*'|-?\d+(?:\.\d+)?|TRUE|FALSE)/i);
                if (defM) defaultVal = evalSqlExpr(defM[1], {}, {}, null);
                const refM = restAttr.match(/\bREFERENCES\s+([A-Za-z_]\w*)\s*\(([^)]+)\)/i);
                const chkM = restAttr.match(/\bCHECK\s*\(([^)]+)\)/i);
                if (chkM) checks.push(chkM[1].trim());
                if (isSerial) seq[cName] = 0;
                columns.push({
                    name: cName,
                    type: cType,
                    serial: isSerial,
                    pk: isPk,
                    notNull: isNotNull,
                    unique: isUnique,
                    defaultVal,
                    references: refM ? { table: stripIdent(refM[1]), col: stripIdent(refM[2]) } : null
                });
            });

            db.tables[tName] = { columns, rows: [], seq, checks };
            statusLogs.push('CREATE TABLE');
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">CREATE TABLE (${tName})</div>`;
            return;
        }

        // DROP TABLE / DROP VIEW
        const dropM = stmt.match(/^DROP\s+(TABLE|VIEW)(\s+IF\s+EXISTS)?\s+([A-Za-z_]\w*|"[^"]+")$/i);
        if (dropM) {
            const kind = dropM[1].toUpperCase();
            const ifEx = Boolean(dropM[2]);
            const name = stripIdent(dropM[3]);
            const store = kind === 'VIEW' ? db.views : db.tables;
            if (!store[name]) {
                if (ifEx) { statusLogs.push(`DROP ${kind}`); return; }
                throw sqlErr(`ERROR: ${kind.toLowerCase()} "${name}" does not exist`);
            }
            delete store[name];
            statusLogs.push(`DROP ${kind}`);
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">DROP ${kind}</div>`;
            return;
        }

        // TRUNCATE TABLE
        const trM = stmt.match(/^TRUNCATE(?:\s+TABLE)?\s+([A-Za-z_]\w*|"[^"]+")(?:\s+RESTART\s+IDENTITY)?$/i);
        if (trM) {
            const tName = stripIdent(trM[1]);
            if (!db.tables[tName]) throw sqlErr(`ERROR: relation "${tName}" does not exist`);
            db.tables[tName].rows = [];
            statusLogs.push('TRUNCATE TABLE');
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">TRUNCATE TABLE</div>`;
            return;
        }

        // ALTER TABLE
        const altM = stmt.match(/^ALTER\s+TABLE\s+([A-Za-z_]\w*)\s+([\s\S]+)$/i);
        if (altM) {
            const tName = stripIdent(altM[1]);
            const tbl = db.tables[tName];
            if (!tbl) throw sqlErr(`ERROR: relation "${tName}" does not exist`);
            const op = altM[2].trim();
            const addM = op.match(/^ADD(?:\s+COLUMN)?\s+([A-Za-z_]\w*)\s+([A-Za-z_]+(?:\([^)]+\))?)([\s\S]*)$/i);
            const dropColM = op.match(/^DROP\s+COLUMN(?:\s+IF\s+EXISTS)?\s+([A-Za-z_]\w*)$/i);
            const renColM = op.match(/^RENAME\s+COLUMN\s+([A-Za-z_]\w*)\s+TO\s+([A-Za-z_]\w*)$/i);
            const renTblM = op.match(/^RENAME\s+TO\s+([A-Za-z_]\w*)$/i);
            if (addM) {
                const cName = stripIdent(addM[1]);
                const defM = (addM[3] || '').match(/\bDEFAULT\s+('[^']*'|-?\d+(?:\.\d+)?|TRUE|FALSE)/i);
                const defVal = defM ? evalSqlExpr(defM[1], {}, {}, null) : null;
                tbl.columns.push({ name: cName, type: addM[2].toUpperCase(), defaultVal: defVal });
                tbl.rows.forEach(r => { r[cName] = defVal; });
            } else if (dropColM) {
                const cName = stripIdent(dropColM[1]);
                tbl.columns = tbl.columns.filter(c => c.name !== cName);
                tbl.rows.forEach(r => { delete r[cName]; });
            } else if (renColM) {
                const oldC = stripIdent(renColM[1]), newC = stripIdent(renColM[2]);
                const colObj = tbl.columns.find(c => c.name === oldC);
                if (!colObj) throw sqlErr(`ERROR: column "${oldC}" does not exist`);
                colObj.name = newC;
                tbl.rows.forEach(r => { r[newC] = r[oldC]; delete r[oldC]; });
            } else if (renTblM) {
                const newT = stripIdent(renTblM[1]);
                db.tables[newT] = tbl;
                delete db.tables[tName];
            } else {
                throw sqlErr(`ERROR: unsupported ALTER TABLE action near "${op}"`);
            }
            statusLogs.push('ALTER TABLE');
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">ALTER TABLE</div>`;
            return;
        }

        // CREATE VIEW
        const vwM = stmt.match(/^CREATE(?:\s+OR\s+REPLACE)?\s+VIEW\s+([A-Za-z_]\w*)\s+AS\s+([\s\S]+)$/i);
        if (vwM) {
            const vName = stripIdent(vwM[1]);
            // Sorgu geçerli mi hemen sına
            executeSelectQuery(vwM[2].trim(), {});
            db.views[vName] = vwM[2].trim();
            statusLogs.push('CREATE VIEW');
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">CREATE VIEW (${vName})</div>`;
            return;
        }

        // CREATE INDEX
        const ixM = stmt.match(/^CREATE(?:\s+UNIQUE)?\s+INDEX(?:\s+IF\s+NOT\s+EXISTS)?\s+([A-Za-z_]\w*)\s+ON\s+([A-Za-z_]\w*)\s*\(([^)]+)\)$/i);
        if (ixM) {
            const idxName = stripIdent(ixM[1]);
            const tName = stripIdent(ixM[2]);
            if (!db.tables[tName]) throw sqlErr(`ERROR: relation "${tName}" does not exist`);
            const cols = splitTopLevel(ixM[3], ',').map(c => stripIdent(c.replace(/\s+(?:ASC|DESC)$/i, '')));
            db.indexes[idxName] = { table: tName, cols };
            statusLogs.push('CREATE INDEX');
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">CREATE INDEX (${idxName})</div>`;
            return;
        }

        // INSERT INTO ... VALUES (...) [RETURNING ...]
        const insM = stmt.match(/^INSERT\s+INTO\s+([A-Za-z_]\w*)\s*(?:\(([^)]+)\)\s*)?VALUES\s+([\s\S]+)$/i);
        if (insM) {
            const tName = stripIdent(insM[1]);
            const tbl = db.tables[tName];
            if (!tbl) throw sqlErr(`ERROR: relation "${tName}" does not exist`);
            let valsPart = insM[3].trim();
            let retClause = null;
            const retH = findTopKeyword(valsPart, ['RETURNING'], true);
            if (retH) {
                retClause = valsPart.slice(retH.idx + retH.len).trim();
                valsPart = valsPart.slice(0, retH.idx).trim();
            }
            const targetCols = insM[2] ? splitTopLevel(insM[2], ',').map(stripIdent) : tbl.columns.map(c => c.name);
            targetCols.forEach(tc => {
                if (!tbl.columns.some(c => c.name === tc)) throw sqlErr(`ERROR: column "${tc}" of relation "${tName}" does not exist`);
            });
            const tuples = splitTopLevel(valsPart, ',').map(tup => {
                const t = tup.trim();
                if (!t.startsWith('(') || !t.endsWith(')')) throw sqlErr(`ERROR: syntax error near "${t}"`);
                return splitTopLevel(t.slice(1, -1), ',').map(x => evalSqlExpr(x, {}, {}, null));
            });

            const insertedRows = [];
            for (const vals of tuples) {
                if (vals.length !== targetCols.length) {
                    throw sqlErr(`ERROR: INSERT has more or fewer expressions than target columns`);
                }
                const row = {};
                tbl.columns.forEach(c => {
                    if (c.serial) {
                        tbl.seq[c.name] = (tbl.seq[c.name] || 0) + 1;
                        row[c.name] = tbl.seq[c.name];
                    } else if (c.defaultVal !== undefined) {
                        row[c.name] = c.defaultVal;
                    } else {
                        row[c.name] = null;
                    }
                });
                targetCols.forEach((cn, idx) => { row[cn] = vals[idx]; });
                validateAndCommitRow(tName, row, -1);
                tbl.rows.push(row);
                insertedRows.push(row);
            }
            statusLogs.push(`INSERT 0 ${insertedRows.length}`);
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">INSERT 0 ${insertedRows.length}</div>`;
            if (retClause) {
                const rr = projectReturning(retClause, insertedRows);
                resultTables.push(rr);
                outputConsole.innerHTML += renderResultTableHtml(rr);
            }
            return;
        }

        // UPDATE tbl SET ... [WHERE ...] [RETURNING ...]
        const updM = stmt.match(/^UPDATE\s+([A-Za-z_]\w*)\s+SET\s+([\s\S]+)$/i);
        if (updM) {
            const tName = stripIdent(updM[1]);
            const tbl = db.tables[tName];
            if (!tbl) throw sqlErr(`ERROR: relation "${tName}" does not exist`);
            let rest = updM[2].trim();
            let retClause = null, whereClause = null;
            const retH = findTopKeyword(rest, ['RETURNING'], true);
            if (retH) { retClause = rest.slice(retH.idx + retH.len).trim(); rest = rest.slice(0, retH.idx).trim(); }
            const whH = findTopKeyword(rest, ['WHERE']);
            if (whH) { whereClause = rest.slice(whH.idx + whH.len).trim(); rest = rest.slice(0, whH.idx).trim(); }
            const assigns = splitTopLevel(rest, ',').map(a => {
                const eq = a.indexOf('=');
                if (eq === -1) throw sqlErr(`ERROR: syntax error in UPDATE SET near "${a}"`);
                const cn = stripIdent(a.slice(0, eq).trim());
                if (!tbl.columns.some(c => c.name === cn)) throw sqlErr(`ERROR: column "${cn}" of relation "${tName}" does not exist`);
                return { col: cn, expr: a.slice(eq + 1).trim() };
            });
            const updatedRows = [];
            for (let ri = 0; ri < tbl.rows.length; ri++) {
                const r = tbl.rows[ri];
                if (!whereClause || Boolean(evalSqlExpr(whereClause, r, {}, null))) {
                    const candidate = { ...r };
                    assigns.forEach(asgn => { candidate[asgn.col] = evalSqlExpr(asgn.expr, r, {}, null); });
                    validateAndCommitRow(tName, candidate, ri);
                    tbl.rows[ri] = candidate;
                    updatedRows.push(candidate);
                }
            }
            statusLogs.push(`UPDATE ${updatedRows.length}`);
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">UPDATE ${updatedRows.length}</div>`;
            if (retClause) {
                const rr = projectReturning(retClause, updatedRows);
                resultTables.push(rr);
                outputConsole.innerHTML += renderResultTableHtml(rr);
            }
            return;
        }

        // DELETE FROM tbl [WHERE ...] [RETURNING ...]
        const delM = stmt.match(/^DELETE\s+FROM\s+([A-Za-z_]\w*)(?:\s+([\s\S]+))?$/i);
        if (delM) {
            const tName = stripIdent(delM[1]);
            const tbl = db.tables[tName];
            if (!tbl) throw sqlErr(`ERROR: relation "${tName}" does not exist`);
            let rest = (delM[2] || '').trim();
            let retClause = null, whereClause = null;
            const retH = findTopKeyword(rest, ['RETURNING'], true);
            if (retH) { retClause = rest.slice(retH.idx + retH.len).trim(); rest = rest.slice(0, retH.idx).trim(); }
            if (/^WHERE\b/i.test(rest)) whereClause = rest.slice(5).trim();
            else if (rest) throw sqlErr(`ERROR: syntax error near "${rest}"`);

            const deletedRows = [];
            const kept = [];
            tbl.rows.forEach(r => {
                if (!whereClause || Boolean(evalSqlExpr(whereClause, r, {}, null))) deletedRows.push(r);
                else kept.push(r);
            });
            tbl.rows = kept;
            statusLogs.push(`DELETE ${deletedRows.length}`);
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">DELETE ${deletedRows.length}</div>`;
            if (retClause) {
                const rr = projectReturning(retClause, deletedRows);
                resultTables.push(rr);
                outputConsole.innerHTML += renderResultTableHtml(rr);
            }
            return;
        }

        const firstTok = stmt.split(/\s+/)[0] || 'token';
        throw sqlErr(`ERROR: syntax error at or near "${firstTok}"`);
    }

    // 7. İfadeleri Böl ve Sırayla Çalıştır
    try {
        const statements = splitTopLevel(cleanedSrc, ';').filter(Boolean);
        for (const s of statements) execStatement(s);

        const textOut = resultTables.length > 0
            ? resultTables.map(formatTableText).join('\n---\n')
            : statusLogs.join('\n');
        window.lastRunCodeState = { lang: 'sql', hasError: false, error: null, output: textOut };
    } catch (err) {
        reportSqlError(err && err.message ? err.message : 'ERROR: SQL sorgu yürütme hatası');
    }
}

function runCPPSandbox(code, outputConsole) {
    outputConsole.innerHTML = `
        <div class="term-line term-prompt" style="color:#38bdf8; margin-bottom:6px;">
            ⚙️ g++ (GCC) 14.1.0 -std=c++20 -O2 main.cpp -o main.out
        </div>
        <div class="term-line" style="color:#475569; margin-bottom:10px;">
            [Target: x86_64-w64-mingw32] Running ./main.out
            -------------------------------------------------------------
        </div>
    `;

    const reportCppError = (errMsg) => {
        outputConsole.innerHTML += `
            <div class="term-line term-err" style="color:#f43f5e; font-weight:bold; margin-top:6px;">
                <i class="fa-solid fa-circle-xmark"></i> ❌ ${escapeHtml(errMsg)}
            </div>
        `;
        window.lastRunCodeState = { lang: 'cpp', hasError: true, error: errMsg, output: '' };
    };

    const cppErr = (msg) => {
        const e = new Error(msg);
        e.isCppErr = true;
        return e;
    };

    // 1. ÖN İŞLEME: INPUT kuyruğu, #include temizleme, yorum temizleme ve temel derleyici denetimi
    const inputQueue = [];
    {
        const inRe = /^\s*\/\/\s*INPUT\s*:\s*(.*)$/gim;
        let m;
        while ((m = inRe.exec(code)) !== null) inputQueue.push(m[1].trim());
    }
    const cinTokenQueue = [];
    const popCinToken = () => {
        if (cinTokenQueue.length > 0) return cinTokenQueue.shift();
        while (inputQueue.length > 0) {
            const line = inputQueue.shift();
            const parts = line.trim().split(/\s+/).filter(Boolean);
            if (parts.length > 0) {
                cinTokenQueue.push(...parts);
                return cinTokenQueue.shift();
            }
        }
        return 'Deniz';
    };
    const popCinLine = () => (inputQueue.length > 0 ? inputQueue.shift() : 'Deniz');
    const vfs = {};

    let stripped = '';
    {
        let i = 0, len = code.length, lineNo = 1;
        while (i < len) {
            const ch = code[i];
            if (ch === '\n') { lineNo++; stripped += '\n'; i++; continue; }
            // Ön işlemci yönergeleri (#include, #pragma vb.)
            if (ch === '#' && (i === 0 || code[i - 1] === '\n' || /^\s*$/.test(code.slice(code.lastIndexOf('\n', i - 1) + 1, i)))) {
                while (i < len && code[i] !== '\n') i++;
                continue;
            }
            if (ch === '/' && code[i + 1] === '/') {
                while (i < len && code[i] !== '\n') i++;
                continue;
            }
            if (ch === '/' && code[i + 1] === '*') {
                const startL = lineNo;
                i += 2;
                let closed = false;
                while (i < len) {
                    if (code[i] === '\n') { lineNo++; stripped += '\n'; }
                    if (code[i] === '*' && code[i + 1] === '/') { i += 2; closed = true; break; }
                    i++;
                }
                if (!closed) { reportCppError(`error: unterminated comment (Satır ${startL})`); return; }
                continue;
            }
            if (ch === '"' || ch === "'") {
                const q = ch;
                stripped += q; i++;
                let closed = false;
                while (i < len && code[i] !== '\n') {
                    stripped += code[i];
                    if (code[i] === '\\' && i + 1 < len) { stripped += code[i + 1]; i += 2; continue; }
                    if (code[i] === q) { closed = true; i++; break; }
                    i++;
                }
                if (!closed) { reportCppError(`error: missing terminating ${q} character (Satır ${lineNo})`); return; }
                continue;
            }
            stripped += ch;
            i++;
        }
    }

    if (!stripped.trim()) {
        outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">[Compilation Finished Successfully. Process returned 0 (0x0).]</div>`;
        window.lastRunCodeState = { lang: 'cpp', hasError: false, error: null, output: '' };
        return;
    }

    // Dengeli parantez kontrolü
    {
        const stack = [];
        let quote = null;
        for (let i = 0; i < stripped.length; i++) {
            const ch = stripped[i];
            if (quote) { if (ch === '\\') { i++; continue; } if (ch === quote) quote = null; continue; }
            if (ch === '"' || ch === "'") { quote = ch; continue; }
            if (ch === '(' || ch === '[' || ch === '{') stack.push(ch);
            else if (ch === ')' || ch === ']' || ch === '}') {
                const top = stack.pop();
                if ((ch === ')' && top !== '(') || (ch === ']' && top !== '[') || (ch === '}' && top !== '{')) {
                    reportCppError(`error: extraneous closing '${ch}'`);
                    return;
                }
            }
        }
        if (stack.length > 0) {
            const miss = stack[stack.length - 1] === '{' ? '}' : (stack[stack.length - 1] === '(' ? ')' : ']');
            reportCppError(`error: expected '${miss}' before end of input`);
            return;
        }
    }

    const noStrCode = stripped.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');
    if (/^\s*(?:print|console\.log|Console\.WriteLine)\s*\(/im.test(noStrCode)) {
        reportCppError("error: 'print' was not declared in this scope — C++'ta 'std::cout << ...;' kullanılır.");
        return;
    }
    if (/\belif\b/.test(noStrCode)) {
        reportCppError("error: 'elif' was not declared in this scope — doğrusu 'else if (...)'.");
        return;
    }
    {
        const lines = noStrCode.split('\n');
        for (let k = 0; k < lines.length; k++) {
            const clean = lines[k].trim();
            const m = clean.match(/\b(?:if|else\s+if|while)\s*\(([^)]+)\)/);
            if (m && /(^|[^=!<>])=([^=]|$)/.test(m[1])) {
                reportCppError(`error: Koşul içinde '=' ataması yapılamaz; eşitlik için '==' kullanın (Satır ${k + 1}).`);
                return;
            }
            if (clean && !/[;{},:(\[+\-*/%=&|?<>]$/.test(clean) && !/<<$|>>$/.test(clean)
                && !/^(?:using|namespace|class|struct|enum|template|if|else|for|while|switch|case|default|try|catch|public:|private:|protected:)\b/.test(clean)
                && !/\b(?:template)\s*<[^>]*>$/.test(clean)) {
                let nextClean = '';
                for (let n = k + 1; n < lines.length; n++) {
                    const nc = lines[n].trim();
                    if (nc) { nextClean = nc; break; }
                }
                if (!nextClean || !/^[.{}=>?:&|+\-*/%)\]<]|^<<|^>>|^->/.test(nextClean)) {
                    reportCppError(`error: expected ';' before '${nextClean ? nextClean.slice(0, 18) : 'end of input'}' (Satır ${k + 1})`);
                    return;
                }
            }
        }
    }

    // 2. İFADE & DEYİM AYRIŞTIRICI YARDIMCILARI
    const GEN_PREFIX = /(?:std::)?(?:vector|map|set|unique_ptr|shared_ptr|make_unique|make_shared|static_cast|Depo|Kutu|Kapsayici|Sonuc|Result|maks|swapVal|kucukBul|yazdir)\s*$/;
    function splitTopLevel(str, sep = ',') {
        const res = [];
        let dp = 0, db = 0, dc = 0, dg = 0, q = null, start = 0;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; }
            if (ch === '"' || ch === "'") { q = ch; continue; }
            if (ch === '(') dp++; else if (ch === ')') dp--;
            else if (ch === '[') db++; else if (ch === ']') db--;
            else if (ch === '{') dc++; else if (ch === '}') dc--;
            else if (ch === '<' && str[i + 1] !== '<' && str[i - 1] !== '<' && str[i + 1] !== '=' && (dg > 0 || GEN_PREFIX.test(str.slice(0, i)))) dg++;
            else if (ch === '>' && dg > 0) dg--;
            else if (dp === 0 && db === 0 && dc === 0 && dg === 0 && str.startsWith(sep, i)) {
                res.push(str.slice(start, i).trim());
                i += sep.length - 1;
                start = i + 1;
            }
        }
        const tail = str.slice(start).trim();
        if (tail) res.push(tail);
        return res;
    }

    function findMatchingOpen(str, openCh, closeCh) {
        if (!str || !str.endsWith(closeCh)) return -1;
        const st = [];
        let q = null;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; }
            if (ch === '"' || ch === "'") { q = ch; continue; }
            if (ch === openCh) st.push(i);
            else if (ch === closeCh) {
                const o = st.pop();
                if (i === str.length - 1) return o !== undefined ? o : -1;
            }
        }
        return -1;
    }

    function findLastTopAccessor(str) {
        let dp = 0, db = 0, dc = 0, q = null, last = null;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; }
            if (ch === '"' || ch === "'") { q = ch; continue; }
            if (ch === '(') dp++; else if (ch === ')') dp--;
            else if (ch === '[') db++; else if (ch === ']') db--;
            else if (ch === '{') dc++; else if (ch === '}') dc--;
            else if (dp === 0 && db === 0 && dc === 0) {
                if (ch === '-' && str[i + 1] === '>') { last = { idx: i, op: '->' }; i++; }
                else if (ch === '.') { last = { idx: i, op: '.' }; }
            }
        }
        return last;
    }

    function findTopToken(str, tokens, rightToLeft = false) {
        let dp = 0, db = 0, dc = 0, dg = 0, q = null, found = null;
        for (let i = 0; i < str.length; i++) {
            const ch = str[i];
            if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; }
            if (ch === '"' || ch === "'") { q = ch; continue; }
            if (ch === '(') dp++; else if (ch === ')') dp--;
            else if (ch === '[') db++; else if (ch === ']') db--;
            else if (ch === '{') dc++; else if (ch === '}') dc--;
            else if (ch === '<' && str[i + 1] !== '<' && str[i - 1] !== '<' && str[i + 1] !== '=' && (dg > 0 || GEN_PREFIX.test(str.slice(0, i)))) dg++;
            else if (ch === '>' && dg > 0) dg--;
            else if (dp === 0 && db === 0 && dc === 0 && dg === 0) {
                for (const tok of tokens) {
                    if (str.startsWith(tok, i)) {
                        if (tok === '<' && (str[i + 1] === '<' || (i > 0 && str[i - 1] === '<'))) continue;
                        if (tok === '>' && (str[i + 1] === '>' || (i > 0 && (str[i - 1] === '>' || str[i - 1] === '-')))) continue;
                        if (tok === ':' && (str[i + 1] === ':' || (i > 0 && str[i - 1] === ':'))) continue;
                        if (tok === '=' && (str[i + 1] === '=' || (i > 0 && '=!<>+-*/%'.includes(str[i - 1])))) continue;
                        if ((tok === '-' && str[i + 1] === '>') || (tok === '+' && str[i + 1] === '+')) continue;
                        if ((tok === '+' || tok === '-' || tok === '*') && i === 0) continue;
                        if ((tok === '+' || tok === '-') && (str[i + 1] === tok || (i > 0 && str[i - 1] === tok))) continue;
                        if ((tok === '-' || tok === '*') && i > 0 && /[(=,+\-*/%!?:<>]$/.test(str.slice(0, i).trim())) continue;
                        found = { idx: i, token: tok };
                        if (!rightToLeft) return found;
                        i += tok.length - 1;
                        break;
                    }
                }
            }
        }
        return found;
    }

    function findBalancedClose(str, openIdx, openCh, closeCh) {
        let depth = 0, q = null;
        for (let i = openIdx; i < str.length; i++) {
            const ch = str[i];
            if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; }
            if (ch === '"' || ch === "'") { q = ch; continue; }
            if (ch === openCh) depth++;
            else if (ch === closeCh) { depth--; if (depth === 0) return i; }
        }
        return str.length - 1;
    }

    // 3. C++20 DEYİM AYRIŞTIRICI
    function parseStatements(src, isTopLevel = true, nsPrefix = '') {
        const stmts = [];
        let i = 0;
        const n = src.length;
        const skipWs = () => { while (i < n && /\s/.test(src[i])) i++; };
        let pendingTemplate = false;

        while (i < n) {
            skipWs();
            if (i >= n) break;
            const rest = src.slice(i);

            if (/^using\s+namespace\s+[a-zA-Z_][\w:]*\s*;/.test(rest) || /^using\s+[a-zA-Z_][\w]*\s*=[^;]+;/.test(rest)) {
                i = src.indexOf(';', i) + 1;
                continue;
            }
            const nsM = rest.match(/^namespace\s+([a-zA-Z_][\w:]*)\s*\{/);
            if (nsM) {
                const b = src.indexOf('{', i);
                const c = findBalancedClose(src, b, '{', '}');
                const subNs = nsPrefix ? `${nsPrefix}::${nsM[1]}` : nsM[1];
                stmts.push(...parseStatements(src.slice(b + 1, c), true, subNs));
                i = c + 1;
                continue;
            }
            const tplM = rest.match(/^template\s*<[^>]+>/);
            if (tplM) {
                pendingTemplate = true;
                i += tplM[0].length;
                continue;
            }
            const enumM = rest.match(/^enum(?:\s+class)?\s+([A-Za-z_]\w*)\s*\{/);
            if (enumM) {
                pendingTemplate = false;
                const b = i + enumM[0].length - 1;
                const c = findBalancedClose(src, b, '{', '}');
                let after = c + 1;
                while (after < n && /\s/.test(src[after])) after++;
                if (src[after] === ';') after++;
                stmts.push({ kind: 'enumDecl', name: enumM[1], nsPrefix, bodySrc: src.slice(b + 1, c) });
                i = after;
                continue;
            }
            const typeM = rest.match(/^(class|struct)\s+([A-Za-z_]\w*)(?:\s*:\s*([^{;]+))?\s*\{/);
            if (typeM) {
                const b = i + typeM[0].length - 1;
                const c = findBalancedClose(src, b, '{', '}');
                let after = c + 1;
                while (after < n && /\s/.test(src[after])) after++;
                if (src[after] === ';') after++;
                const rawBase = typeM[3] ? typeM[3].trim().split(',')[0].replace(/\b(?:public|private|protected)\s+/, '').trim() : null;
                stmts.push({ kind: 'typeDecl', typeKind: typeM[1], name: typeM[2], nsPrefix, baseName: rawBase, isTemplate: pendingTemplate, bodySrc: src.slice(b + 1, c) });
                pendingTemplate = false;
                i = after;
                continue;
            }
            if (rest[0] === '{') {
                const bc = findBalancedClose(src, i, '{', '}');
                stmts.push({ kind: 'block', body: parseStatements(src.slice(i + 1, bc), false, nsPrefix) });
                i = bc + 1;
                continue;
            }
            if (/^do\b/.test(rest) && (rest[2] === '{' || /\s/.test(rest[2]))) {
                const ob = src.indexOf('{', i + 2);
                const cb = findBalancedClose(src, ob, '{', '}');
                const afterDo = src.slice(cb + 1);
                const wm = afterDo.match(/^\s*while\s*\(/);
                if (!wm) throw cppErr("error: expected 'while' in do/while loop");
                const wo = cb + 1 + wm[0].length - 1;
                const wc = findBalancedClose(src, wo, '(', ')');
                let semi = wc + 1;
                while (semi < n && /\s/.test(src[semi])) semi++;
                if (src[semi] === ';') semi++;
                stmts.push({ kind: 'doWhile', body: parseStatements(src.slice(ob + 1, cb), false, nsPrefix), cond: src.slice(wo + 1, wc).trim() });
                i = semi;
                continue;
            }
            const ctrlM = rest.match(/^(if|for|while|switch|try)\b/);
            if (ctrlM && (rest[ctrlM[1].length] === '(' || rest[ctrlM[1].length] === '{' || /\s/.test(rest[ctrlM[1].length]))) {
                const kw = ctrlM[1];
                let k = i + kw.length;
                while (k < n && /\s/.test(src[k])) k++;
                let hdr = '';
                if (kw !== 'try' && src[k] === '(') {
                    const hc = findBalancedClose(src, k, '(', ')');
                    hdr = src.slice(k + 1, hc).trim();
                    k = hc + 1;
                    while (k < n && /\s/.test(src[k])) k++;
                }
                if (kw === 'switch') {
                    const cb = findBalancedClose(src, k, '{', '}');
                    stmts.push({ kind: 'switch', hdr, body: src.slice(k + 1, cb) });
                    i = cb + 1;
                    continue;
                }
                if (kw === 'try') {
                    const tc = findBalancedClose(src, k, '{', '}');
                    const tryBody = parseStatements(src.slice(k + 1, tc), false, nsPrefix);
                    k = tc + 1;
                    let catchVar = null, catchBody = null;
                    const remC = src.slice(k);
                    const cm = remC.match(/^\s*catch\s*(?:\(\s*([^)]+)\))?\s*\{/);
                    if (cm) {
                        const cOpen = k + cm[0].length - 1;
                        const cClose = findBalancedClose(src, cOpen, '{', '}');
                        if (cm[1]) {
                            const toks = cm[1].trim().split(/\s+/);
                            catchVar = toks[toks.length - 1].replace(/^&+/, '');
                        }
                        catchBody = parseStatements(src.slice(cOpen + 1, cClose), false, nsPrefix);
                        k = cClose + 1;
                    }
                    stmts.push({ kind: 'try', tryBody, catchVar, catchBody });
                    i = k;
                    continue;
                }
                let body, nextIdx;
                if (src[k] === '{') {
                    const bc = findBalancedClose(src, k, '{', '}');
                    body = parseStatements(src.slice(k + 1, bc), false, nsPrefix);
                    nextIdx = bc + 1;
                } else {
                    const single = readSimple(k);
                    body = parseStatements(single.hasSemi ? (single.text + ';') : single.text, false, nsPrefix);
                    nextIdx = single.end;
                }
                if (kw === 'if') {
                    const branches = [{ cond: hdr, body }];
                    let elseBody = null;
                    i = nextIdx;
                    while (true) {
                        skipWs();
                        if (/^else\s+if\b/.test(src.slice(i))) {
                            const eo = src.indexOf('(', i);
                            const ec = findBalancedClose(src, eo, '(', ')');
                            const ehdr = src.slice(eo + 1, ec).trim();
                            let ek = ec + 1;
                            while (ek < n && /\s/.test(src[ek])) ek++;
                            if (src[ek] === '{') {
                                const ebc = findBalancedClose(src, ek, '{', '}');
                                branches.push({ cond: ehdr, body: parseStatements(src.slice(ek + 1, ebc), false, nsPrefix) });
                                i = ebc + 1;
                            } else {
                                const sg = readSimple(ek);
                                branches.push({ cond: ehdr, body: parseStatements(sg.hasSemi ? (sg.text + ';') : sg.text, false, nsPrefix) });
                                i = sg.end;
                            }
                        } else if (/^else\b/.test(src.slice(i))) {
                            let ek = i + 4;
                            while (ek < n && /\s/.test(src[ek])) ek++;
                            if (src[ek] === '{') {
                                const ebc = findBalancedClose(src, ek, '{', '}');
                                elseBody = parseStatements(src.slice(ek + 1, ebc), false, nsPrefix);
                                i = ebc + 1;
                            } else {
                                const sg = readSimple(ek);
                                elseBody = parseStatements(sg.hasSemi ? (sg.text + ';') : sg.text, false, nsPrefix);
                                i = sg.end;
                            }
                            break;
                        } else break;
                    }
                    stmts.push({ kind: 'if', branches, elseBody });
                } else {
                    stmts.push({ kind: kw, hdr, body });
                    i = nextIdx;
                }
                continue;
            }
            // Üst düzey fonksiyon tanımı veya prototipi (blok içinde asla prototip atlama!)
            if (isTopLevel) {
                const fnM = rest.match(/^(?:(?:inline|static|virtual|constexpr)\s+)*((?:[A-Za-z_][\w:*&]*(?:\s*<[^>]*>)?\s+)+)([A-Za-z_]\w*)\s*\(/);
                if (fnM && !['return', 'delete', 'throw', 'sizeof', 'if', 'while', 'for', 'switch'].includes(fnM[1].trim())) {
                    const po = i + fnM[0].length - 1;
                    const pc = findBalancedClose(src, po, '(', ')');
                    let k = pc + 1;
                    while (k < n && /\s/.test(src[k])) k++;
                    if (src[k] === ';' && !/^(?:std::)?(?:ofstream|ifstream|stringstream)$/.test(fnM[1].trim())) {
                        pendingTemplate = false;
                        i = k + 1;
                        continue;
                    }
                    if (src[k] === '{') {
                        const bc = findBalancedClose(src, k, '{', '}');
                        stmts.push({
                            kind: 'funcDecl',
                            retType: fnM[1].trim(),
                            name: fnM[2],
                            nsPrefix,
                            paramsStr: src.slice(po + 1, pc).trim(),
                            body: parseStatements(src.slice(k + 1, bc), false, nsPrefix)
                        });
                        pendingTemplate = false;
                        i = bc + 1;
                        continue;
                    }
                }
            }

            pendingTemplate = false;
            const simple = readSimple(i);
            const txt = simple.text.trim();
            if (!simple.hasSemi && txt) throw cppErr(`error: expected ';' after '${txt.slice(0, 35)}'`);
            if (txt) stmts.push({ kind: 'simple', text: txt });
            i = simple.end;
        }
        return stmts;

        function readSimple(startIdx) {
            let dp = 0, db = 0, dc = 0, q = null;
            for (let k = startIdx; k < n; k++) {
                const c = src[k];
                if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; continue; }
                if (c === '"' || c === "'") { q = c; continue; }
                if (c === '(') dp++; else if (c === ')') dp--;
                else if (c === '[') db++; else if (c === ']') db--;
                else if (c === '{') dc++; else if (c === '}') dc--;
                else if (c === ';' && dp === 0 && db === 0 && dc === 0) {
                    return { text: src.slice(startIdx, k).trim(), end: k + 1, hasSemi: true };
                }
            }
            return { text: src.slice(startIdx).trim(), end: n, hasSemi: false };
        }
    }

    // 4. C++20 ÇALIŞMA ZAMANI ORTAMI (RAII, Pointers, SmartPtr, STL, Templates, FStream)
    const outLines = [];
    let curLineBuf = '';
    const flushCoutLine = () => { outLines.push(curLineBuf); curLineBuf = ''; };
    const appendCoutText = (txt) => {
        const s = String(txt);
        if (!s.includes('\n')) { curLineBuf += s; return; }
        const pts = s.split('\n');
        curLineBuf += pts[0];
        for (let idx = 1; idx < pts.length; idx++) {
            outLines.push(curLineBuf);
            curLineBuf = pts[idx];
        }
    };

    const rootScope = { parent: null, vars: {}, numTypes: {}, ownedObjs: [] };
    const typesMap = {};
    const enumsMap = {};
    const funcsMap = {};
    let nextPtrAddr = 1000;
    let nextAllocId = 1;
    const freedAllocIds = new Set();

    function makeDouble(v) { return { __cppDouble: true, value: Number(v) }; }
    function unwrapRaw(v) { return (v && typeof v === 'object' && v.__cppDouble) ? v.value : v; }
    function unwrapNum(v) {
        if (v && typeof v === 'object' && v.__cppEnum) return v.value;
        const r = unwrapRaw(v);
        if (typeof r === 'number') return r;
        if (typeof r === 'boolean') return r ? 1 : 0;
        const n = Number(r);
        return isNaN(n) ? 0 : n;
    }
    function isCppFloat(v) { return Boolean(v && typeof v === 'object' && v.__cppDouble); }

    function formatCppVal(v) {
        if (v === null || v === undefined) return 'nullptr';
        if (v && v.__cppEnum) return String(v.value);
        if (v && v.__cppDouble) return String(v.value);
        if (typeof v === 'boolean') return v ? '1' : '0';
        if (v && v.__cppPtr) return `0x${v.addr.toString(16)}`;
        if (v && v.__cppSmartPtr) return v.target ? `ptr(${v.type})` : 'nullptr';
        if (v && v.__cppObj) return `[${v.__type.name}]`;
        return String(v);
    }

    function createScope(parent) { return { parent, vars: {}, numTypes: {}, ownedObjs: [] }; }
    function getVar(sc, name) {
        let cur = sc;
        while (cur) {
            if (Object.prototype.hasOwnProperty.call(cur.vars, name)) return { found: true, value: cur.vars[name], owner: cur };
            cur = cur.parent;
        }
        if (name !== 'this') {
            const tf = getVar(sc, 'this');
            if (tf.found && tf.value && tf.value.__cppObj) {
                if (Object.prototype.hasOwnProperty.call(tf.value, name)) {
                    return { found: true, value: tf.value[name], owner: { vars: tf.value, numTypes: {} } };
                }
                if (tf.value.__type && tf.value.__type.statics && Object.prototype.hasOwnProperty.call(tf.value.__type.statics, name)) {
                    return { found: true, value: tf.value.__type.statics[name], owner: { vars: tf.value.__type.statics, numTypes: {} } };
                }
            }
        }
        return { found: false, value: undefined, owner: null };
    }
    function declareVar(sc, name, val, numType = '') {
        sc.vars[name] = val;
        if (numType) sc.numTypes[name] = numType;
        if (val && val.__cppObj && sc.ownedObjs) sc.ownedObjs.push(val);
    }
    function assignVar(sc, name, val) {
        const f = getVar(sc, name);
        if (f.found) { f.owner.vars[name] = val; return; }
        sc.vars[name] = val;
    }

    function registerTypeDecl(stmt) {
        if (stmt.kind === 'enumDecl') {
            const members = {};
            let curV = 0;
            splitTopLevel(stmt.bodySrc, ',').filter(Boolean).forEach(entry => {
                const eq = entry.indexOf('=');
                if (eq !== -1) {
                    const nm = entry.slice(0, eq).trim();
                    const p = parseInt(entry.slice(eq + 1).trim(), 10);
                    if (!isNaN(p)) curV = p;
                    members[nm] = { __cppEnum: stmt.name, name: nm, value: curV };
                } else {
                    const nm = entry.trim();
                    members[nm] = { __cppEnum: stmt.name, name: nm, value: curV };
                }
                curV++;
            });
            enumsMap[stmt.name] = members;
            if (stmt.nsPrefix) enumsMap[`${stmt.nsPrefix}::${stmt.name}`] = members;
            return;
        }
        const t = {
            kind: stmt.typeKind,
            name: stmt.name,
            baseName: stmt.baseName,
            isAbstract: false,
            props: {},
            statics: {},
            methods: [],
            constructors: [],
            dtor: null
        };
        const s = stmt.bodySrc;
        let idx = 0, len = s.length;
        const skip = () => { while (idx < len && /\s/.test(s[idx])) idx++; };
        while (idx < len) {
            skip();
            if (idx >= len) break;
            const rem = s.slice(idx);
            const accM = rem.match(/^(?:public|private|protected)\s*:/);
            if (accM) { idx += accM[0].length; continue; }

            // Destructor: ~ClassName() { ... }
            const dtorM = rem.match(new RegExp(`^(?:virtual\\s+)?~${stmt.name}\\s*\\(\\s*\\)\\s*\\{`));
            if (dtorM) {
                const ob = idx + dtorM[0].length - 1;
                const cb = findBalancedClose(s, ob, '{', '}');
                t.dtor = { body: parseStatements(s.slice(ob + 1, cb), false, stmt.nsPrefix || '') };
                idx = cb + 1;
                continue;
            }
            // Constructor: ClassName(params) [: initList] { body }
            const ctorM = rem.match(new RegExp(`^${stmt.name}\\s*\\(`));
            if (ctorM) {
                const po = idx + ctorM[0].length - 1;
                const pc = findBalancedClose(s, po, '(', ')');
                let k = pc + 1;
                while (k < len && /\s/.test(s[k])) k++;
                let initItems = [];
                if (s[k] === ':') {
                    const ob = s.indexOf('{', k + 1);
                    if (ob !== -1) {
                        initItems = splitTopLevel(s.slice(k + 1, ob), ',').filter(Boolean);
                        k = ob;
                    }
                }
                if (s[k] === '{') {
                    const bc = findBalancedClose(s, k, '{', '}');
                    t.constructors.push({
                        params: parseParamList(s.slice(po + 1, pc)),
                        initItems,
                        body: parseStatements(s.slice(k + 1, bc), false, stmt.nsPrefix || '')
                    });
                    idx = bc + 1;
                    continue;
                }
            }
            // Üye Metot (virtual / override / = 0 / static / const)
            const mMatch = rem.match(/^(?:(?:virtual|static|inline)\s+)*([A-Za-z_][\w:<>,*&\s]*?)\s+([A-Za-z_]\w*)\s*\(/);
            if (mMatch) {
                const isStatic = /\bstatic\b/.test(mMatch[0]);
                const po = idx + mMatch[0].length - 1;
                const pc = findBalancedClose(s, po, '(', ')');
                let k = pc + 1;
                while (k < len && /\s/.test(s[k])) k++;
                const afterP = s.slice(k);
                // Saf sanal (= 0) kontrolü: virtual void ciz() const = 0;
                const pvM = afterP.match(/^(?:(?:const|override)\s+)*=\s*0\s*;/);
                if (pvM) {
                    t.isAbstract = true;
                    t.methods.push({ name: mMatch[2], params: parseParamList(s.slice(po + 1, pc)), body: [], isStatic });
                    idx = k + pvM[0].length;
                    continue;
                }
                const sigEnd = afterP.match(/^(?:(?:const|override|default)\s*)*(?:;|=[^;]+;)/);
                if (sigEnd && !afterP.startsWith('{')) {
                    idx = k + sigEnd[0].length;
                    continue;
                }
                const modSkip = afterP.match(/^(?:(?:const|override)\s+)+/);
                if (modSkip) k += modSkip[0].length;
                if (s[k] === '{') {
                    const bc = findBalancedClose(s, k, '{', '}');
                    t.methods.push({ name: mMatch[2], params: parseParamList(s.slice(po + 1, pc)), body: parseStatements(s.slice(k + 1, bc), false, stmt.nsPrefix || ''), isStatic });
                    idx = bc + 1;
                    continue;
                }
            }
            // Üye Alan (field)
            const fM = rem.match(/^([^;{}]+);/);
            if (fM) {
                const isStaticProp = /\bstatic\b/.test(fM[1]);
                const decl = fM[1].replace(/^(?:(?:static|const|constexpr|mutable)\s+)+/, '').trim();
                const eq = decl.indexOf('=');
                if (eq !== -1) {
                    const pts = decl.slice(0, eq).trim().split(/\s+/);
                    const pName = pts[pts.length - 1].replace(/^[*&]+/, '');
                    const pVal = evalExpr(decl.slice(eq + 1).trim(), rootScope);
                    if (isStaticProp) t.statics[pName] = pVal; else t.props[pName] = pVal;
                } else {
                    const pts = decl.split(/\s+/);
                    const pName = pts[pts.length - 1].replace(/^[*&]+/, '');
                    const tName = pts.slice(0, -1).join(' ');
                    const pVal = initDefaultForType(tName);
                    if (isStaticProp) t.statics[pName] = pVal; else t.props[pName] = pVal;
                }
                idx += fM[0].length;
                continue;
            }
            idx++;
        }
        typesMap[stmt.name] = t;
        if (stmt.nsPrefix) typesMap[`${stmt.nsPrefix}::${stmt.name}`] = t;
    }

    function initDefaultForType(tName) {
        const clean = (tName || '').replace(/^std::/, '').trim();
        if (/^vector\s*</.test(clean)) return { __cppVec: true, items: [] };
        if (/^map\s*</.test(clean)) return { __cppMap: true, map: {} };
        if (/^set\s*</.test(clean)) return { __cppSet: true, items: [] };
        if (clean === 'string') return '';
        if (clean === 'bool') return false;
        if (/^(?:double|float)$/.test(clean)) return makeDouble(0);
        if (/\*/.test(clean)) return null;
        return 0;
    }

    function parseParamList(str) {
        if (!str || !str.trim()) return [];
        return splitTopLevel(str, ',').filter(Boolean).map(raw => {
            let p = raw.trim(), defExpr = null;
            const eq = p.indexOf('=');
            if (eq !== -1) { defExpr = p.slice(eq + 1).trim(); p = p.slice(0, eq).trim(); }
            const toks = p.split(/\s+/);
            const last = toks[toks.length - 1];
            const isRef = !/\bconst\b/.test(p) && (p.includes('&'));
            const name = last.replace(/^[*&]+/, '');
            const pType = toks.slice(0, -1).join(' ');
            return { name, isRef, pType, defExpr };
        });
    }

    function findClassMethod(cls, methodName, argCount) {
        let cur = cls;
        while (cur) {
            const hit = cur.methods.find(m => m.name === methodName && m.params.length === argCount) || cur.methods.find(m => m.name === methodName);
            if (hit) return hit;
            cur = (cur.baseName && typesMap[cur.baseName]) ? typesMap[cur.baseName] : null;
        }
        return null;
    }

    function invokeFunction(fn, argExprs, callerScope, thisObj) {
        const fScope = createScope(rootScope);
        if (thisObj) fScope.vars['this'] = thisObj;
        const refLinks = [];
        fn.params.forEach((p, idx) => {
            if (idx < argExprs.length) {
                const aExpr = argExprs[idx].trim();
                if (p.isRef && /^[A-Za-z_]\w*$/.test(aExpr)) {
                    const orig = getVar(callerScope, aExpr);
                    if (orig.found) {
                        refLinks.push({ pName: p.name, origOwner: orig.owner, origName: aExpr });
                        declareVar(fScope, p.name, orig.value);
                        return;
                    }
                }
                declareVar(fScope, p.name, evalExpr(aExpr, callerScope));
            } else if (p.defExpr) {
                declareVar(fScope, p.name, evalExpr(p.defExpr, callerScope));
            }
        });
        const sig = execBlock(fn.body, fScope, { inLoop: false, inFunc: true });
        refLinks.forEach(rl => { rl.origOwner.vars[rl.origName] = fScope.vars[rl.pName]; });
        return (sig && sig.type === 'return') ? sig.value : null;
    }

    function invokeDestructor(obj) {
        if (!obj || !obj.__cppObj || obj.__destroyed) return;
        obj.__destroyed = true;
        let cur = obj.__type;
        while (cur) {
            if (cur.dtor) {
                const dScope = createScope(rootScope);
                dScope.vars['this'] = obj;
                execBlock(cur.dtor.body, dScope, { inLoop: false, inFunc: true });
            }
            cur = (cur.baseName && typesMap[cur.baseName]) ? typesMap[cur.baseName] : null;
        }
    }

    function instantiateType(typeName, argExprs, callerScope) {
        const cls = typesMap[typeName];
        if (!cls) throw cppErr(`error: unknown type name '${typeName}'`);
        if (cls.isAbstract) throw cppErr(`error: cannot declare variable of abstract type '${typeName}'`);

        const inst = { __cppObj: true, __type: cls };
        const chain = [];
        let cur = cls;
        while (cur) { chain.unshift(cur); cur = (cur.baseName && typesMap[cur.baseName]) ? typesMap[cur.baseName] : null; }
        chain.forEach(c => Object.keys(c.props).forEach(k => {
            const v = c.props[k];
            if (v && v.__cppVec) inst[k] = { __cppVec: true, items: [...v.items] };
            else if (v && v.__cppMap) inst[k] = { __cppMap: true, map: { ...v.map } };
            else if (v && v.__cppSet) inst[k] = { __cppSet: true, items: [...v.items] };
            else inst[k] = v;
        }));

        if (cls.constructors.length > 0) {
            const evaluatedArgs = argExprs.map(a => evalExpr(a, callerScope));
            let ctor = null;
            if (evaluatedArgs.length === 1 && evaluatedArgs[0] && evaluatedArgs[0].__cppObj && evaluatedArgs[0].__type.name === cls.name) {
                ctor = cls.constructors.find(c => c.params.length === 1 && new RegExp(`\\b${cls.name}\\b`).test(c.params[0].pType));
            }
            if (!ctor) {
                ctor = cls.constructors.find(c => c.params.length === evaluatedArgs.length && !(evaluatedArgs.length === 1 && !(evaluatedArgs[0] && evaluatedArgs[0].__cppObj) && new RegExp(`\\b${cls.name}\\b`).test(c.params[0].pType)))
                    || cls.constructors.find(c => c.params.length === evaluatedArgs.length)
                    || cls.constructors[0];
            }
            if (ctor) {
                const cScope = createScope(rootScope);
                cScope.vars['this'] = inst;
                ctor.params.forEach((p, idx) => {
                    if (idx < evaluatedArgs.length) declareVar(cScope, p.name, evaluatedArgs[idx]);
                    else if (p.defExpr) declareVar(cScope, p.name, evalExpr(p.defExpr, callerScope));
                });
                ctor.initItems.forEach(item => {
                    const im = item.match(/^([A-Za-z_]\w*)\s*\(([\s\S]*)\)$/);
                    if (!im) return;
                    const iName = im[1], iArgs = im[2].trim() ? splitTopLevel(im[2], ',') : [];
                    if (cls.baseName === iName && typesMap[cls.baseName]) {
                        const baseC = typesMap[cls.baseName];
                        const bCtor = baseC.constructors.find(c => c.params.length === iArgs.length) || baseC.constructors[0];
                        if (bCtor) {
                            const bScope = createScope(rootScope);
                            bScope.vars['this'] = inst;
                            bCtor.params.forEach((bp, bi) => { if (bi < iArgs.length) declareVar(bScope, bp.name, evalExpr(iArgs[bi], cScope)); });
                            bCtor.initItems.forEach(biItem => {
                                const bm = biItem.match(/^([A-Za-z_]\w*)\s*\(([\s\S]*)\)$/);
                                if (bm && Object.prototype.hasOwnProperty.call(inst, bm[1])) inst[bm[1]] = evalExpr(bm[2], bScope);
                            });
                            execBlock(bCtor.body, bScope, { inLoop: false, inFunc: true });
                        }
                    } else if (Object.prototype.hasOwnProperty.call(inst, iName)) {
                        inst[iName] = evalExpr(iArgs[0] || '0', cScope);
                    }
                });
                execBlock(ctor.body, cScope, { inLoop: false, inFunc: true });
            }
        } else if (argExprs.length > 0) {
            // Struct aggregate init: Nokta n(3, 4);
            const keys = Object.keys(inst).filter(k => !k.startsWith('__'));
            keys.forEach((k, idx) => { if (idx < argExprs.length) inst[k] = evalExpr(argExprs[idx], callerScope); });
        }
        return inst;
    }

    function evalLambda(lam, argValues) {
        const lScope = createScope(lam.scope);
        lam.params.forEach((p, idx) => declareVar(lScope, p.name, argValues[idx]));
        if (lam.isBlock) {
            const sig = execBlock(lam.bodyStmts, lScope, { inLoop: false, inFunc: true });
            return (sig && sig.type === 'return') ? sig.value : null;
        }
        return evalExpr(lam.bodyExpr, lScope);
    }

    function callMethodOrStatic(calleeRaw, argExprs, scope) {
        const callee = calleeRaw.trim();
        const normCallee = callee.replace(/^std::/, '');
        const evalArgs = () => argExprs.map(a => evalExpr(a, scope));

        // static_cast<T>(expr)
        const castM = normCallee.match(/^static_cast\s*<([^>]+)>$/);
        if (castM) {
            const v = evalExpr(argExprs[0] || '0', scope);
            const targetT = castM[1].replace(/^std::/, '').trim();
            if (/^(?:double|float)$/.test(targetT)) return makeDouble(unwrapNum(v));
            if (targetT === 'string') return formatCppVal(v);
            return Math.trunc(unwrapNum(v));
        }

        // std::make_unique<T>(...) / std::make_shared<T>(...)
        const smartM = normCallee.match(/^(make_unique|make_shared)\s*<([^>]+)>$/);
        if (smartM) {
            const innerT = smartM[2].replace(/^std::/, '').trim();
            const isCls = Boolean(typesMap[innerT]);
            const target = isCls ? instantiateType(innerT, argExprs, scope) : (argExprs[0] ? evalExpr(argExprs[0], scope) : initDefaultForType(innerT));
            return { __cppSmartPtr: smartM[1] === 'make_unique' ? 'unique' : 'shared', type: innerT, target, refCount: 1 };
        }

        if (normCallee === 'getline') {
            const srcName = (argExprs[0] || '').trim().replace(/^std::/, '');
            const outVarName = (argExprs[1] || '').trim();
            if (srcName === 'cin') {
                assignVar(scope, outVarName, popCinLine());
                return true;
            }
            const fObj = getVar(scope, srcName);
            if (fObj.found && fObj.value && fObj.value.__cppIfstream) {
                const strm = fObj.value;
                if (!strm.isOpen) throw cppErr(`std::runtime_error: File '${strm.path}' could not be opened`);
                if (strm.lineIdx >= strm.lines.length) return false;
                assignVar(scope, outVarName, strm.lines[strm.lineIdx++]);
                return true;
            }
            return false;
        }
        if (normCallee === 'stoi') {
            const s = String(unwrapRaw(evalExpr(argExprs[0] || '""', scope))).trim();
            if (!/^[+-]?\d+$/.test(s)) throw cppErr(`std::invalid_argument: stoi failed for '${s}'`);
            return parseInt(s, 10);
        }
        if (normCallee === 'stod') {
            const s = String(unwrapRaw(evalExpr(argExprs[0] || '""', scope))).trim();
            const n = parseFloat(s);
            if (isNaN(n)) throw cppErr(`std::invalid_argument: stod failed for '${s}'`);
            return makeDouble(n);
        }
        if (normCallee === 'to_string') return formatCppVal(evalExpr(argExprs[0] || '0', scope));
        if (normCallee === 'move') return evalExpr(argExprs[0] || '0', scope);
        if (normCallee === 'abs') return Math.abs(unwrapNum(evalExpr(argExprs[0] || '0', scope)));
        if (normCallee === 'max') { const a = evalArgs(); return Math.max(unwrapNum(a[0]), unwrapNum(a[1])); }
        if (normCallee === 'min') { const a = evalArgs(); return Math.min(unwrapNum(a[0]), unwrapNum(a[1])); }
        if (normCallee === 'sqrt') return makeDouble(Math.sqrt(unwrapNum(evalExpr(argExprs[0] || '0', scope))));
        if (normCallee === 'runtime_error' || normCallee === 'invalid_argument') {
            const msg = argExprs[0] ? String(unwrapRaw(evalExpr(argExprs[0], scope))) : 'runtime error';
            return { __cppEx: true, msg };
        }
        if (normCallee === 'sort') {
            const bExpr = (argExprs[0] || '').trim();
            const vecExpr = bExpr.replace(/\.(?:begin|cbegin)\s*\(\s*\)$/, '');
            const vec = evalExpr(vecExpr, scope);
            const cmp = argExprs[2] ? evalExpr(argExprs[2], scope) : null;
            if (vec && vec.__cppVec) {
                vec.items.sort((a, b) => cmp ? (unwrapNum(evalLambda(cmp, [a, b])) ? -1 : 1) : (unwrapNum(a) - unwrapNum(b)));
            }
            return null;
        }
        if (normCallee === 'count_if') {
            const bExpr = (argExprs[0] || '').trim();
            const vecExpr = bExpr.replace(/\.(?:begin|cbegin)\s*\(\s*\)$/, '');
            const vec = evalExpr(vecExpr, scope);
            const pred = evalExpr(argExprs[2], scope);
            if (vec && vec.__cppVec && pred && pred.__cppLambda) {
                return vec.items.filter(x => Boolean(unwrapRaw(evalLambda(pred, [x])))).length;
            }
            return 0;
        }

        // Kullanıcı veya şablon fonksiyonları (maks<int>(3, 7) dahil) ve geçici nesne oluşturucular
        const baseFnName = normCallee.replace(/<[^>]+>$/, '');
        if (typesMap[callee] || typesMap[baseFnName]) {
            const tKey = typesMap[callee] ? callee : baseFnName;
            return instantiateType(tKey, argExprs, scope);
        }
        if (funcsMap[callee]) {
            const fn = funcsMap[callee].find(f => f.params.length === argExprs.length) || funcsMap[callee][0];
            if (fn) return invokeFunction(fn, argExprs, scope, null);
        }
        if (funcsMap[baseFnName]) {
            const fn = funcsMap[baseFnName].find(f => f.params.length === argExprs.length) || funcsMap[baseFnName][0];
            if (fn) return invokeFunction(fn, argExprs, scope, null);
        }
        const lv = getVar(scope, baseFnName);
        if (lv.found && lv.value && lv.value.__cppLambda) {
            return evalLambda(lv.value, evalArgs());
        }

        // Sınıf static metodu veya namespace fonksiyonu: Matematik::kare(5), App::ad()
        if (normCallee.includes('::')) {
            const pts = normCallee.split('::');
            const mName = pts.pop();
            const clsName = pts.join('::');
            if (typesMap[clsName]) {
                const sm = findClassMethod(typesMap[clsName], mName, argExprs.length);
                if (sm) return invokeFunction(sm, argExprs, scope, null);
            }
            if (funcsMap[`${clsName}::${mName}`]) {
                const fn = funcsMap[`${clsName}::${mName}`].find(f => f.params.length === argExprs.length) || funcsMap[`${clsName}::${mName}`][0];
                if (fn) return invokeFunction(fn, argExprs, scope, null);
            }
        }

        const acc = findLastTopAccessor(callee);
        if (acc) {
            const targetExpr = callee.slice(0, acc.idx).trim();
            const methodName = callee.slice(acc.idx + acc.op.length).trim();
            let obj = evalExpr(targetExpr, scope);
            if (acc.op === '->') {
                if (obj === null || obj === undefined) throw cppErr('SIGSEGV: Null pointer dereference');
                if (obj.__cppSmartPtr) obj = obj.target;
                else if (obj.__cppPtr) obj = obj.owner.vars[obj.targetVar];
            }
            if (obj && obj.__cppSmartPtr && methodName === 'use_count') return obj.refCount || 1;
            if (obj && obj.__cppOfstream) {
                if (methodName === 'close') return null;
                if (methodName === 'is_open') return true;
            }
            if (obj && obj.__cppIfstream) {
                if (methodName === 'is_open') return obj.isOpen;
                if (methodName === 'close') return null;
            }
            if (obj && obj.__cppEx && methodName === 'what') return obj.msg;
            if (obj && obj.__cppObj) {
                const im = findClassMethod(obj.__type, methodName, argExprs.length);
                if (im) return invokeFunction(im, argExprs, scope, obj);
            }
            if (typeof obj === 'string') {
                const args = evalArgs();
                if (methodName === 'length' || methodName === 'size') return obj.length;
                if (methodName === 'empty') return obj.length === 0;
                if (methodName === 'substr') {
                    const pos = unwrapNum(args[0] ?? 0);
                    return args.length > 1 ? obj.substr(pos, unwrapNum(args[1])) : obj.substr(pos);
                }
                if (methodName === 'find') {
                    const ix = obj.indexOf(String(unwrapRaw(args[0] ?? '')));
                    return ix === -1 ? -1 : ix;
                }
            }
            if (obj && obj.__cppVec) {
                const args = evalArgs();
                if (methodName === 'push_back') { obj.items.push(args[0]); return null; }
                if (methodName === 'pop_back') { obj.items.pop(); return null; }
                if (methodName === 'front') { if (!obj.items.length) throw cppErr('std::out_of_range: empty vector'); return obj.items[0]; }
                if (methodName === 'back') { if (!obj.items.length) throw cppErr('std::out_of_range: empty vector'); return obj.items[obj.items.length - 1]; }
                if (methodName === 'size') return obj.items.length;
                if (methodName === 'empty') return obj.items.length === 0;
                if (methodName === 'clear') { obj.items.length = 0; return null; }
                if (methodName === 'at') {
                    const ix = unwrapNum(args[0]);
                    if (ix < 0 || ix >= obj.items.length) throw cppErr('std::out_of_range: vector::_M_range_check');
                    return obj.items[ix];
                }
                if (methodName === 'begin' || methodName === 'end') return obj;
            }
            if (obj && obj.__cppMap) {
                const args = evalArgs();
                const k = String(unwrapRaw(args[0] ?? ''));
                if (methodName === 'count') return Object.prototype.hasOwnProperty.call(obj.map, k) ? 1 : 0;
                if (methodName === 'size') return Object.keys(obj.map).length;
                if (methodName === 'erase') { delete obj.map[k]; return 1; }
            }
            if (obj && obj.__cppSet) {
                const args = evalArgs();
                const v = unwrapRaw(args[0]);
                if (methodName === 'insert') { if (!obj.items.includes(v)) obj.items.push(v); return null; }
                if (methodName === 'count') return obj.items.includes(v) ? 1 : 0;
                if (methodName === 'size') return obj.items.length;
            }
            throw cppErr(`error: '${targetExpr}' has no member named '${methodName}'`);
        }
        throw cppErr(`error: '${callee}' was not declared in this scope`);
    }

    function evalExpr(expr, scope) {
        expr = (expr || '').trim();
        const sc = scope || rootScope;
        if (!expr) return null;

        // Lambda: [](int a) { ... } veya [&](int x) { return ...; }
        const lamM = expr.match(/^\[[^\]]*\]\s*\(([^)]*)\)\s*(?:->[^{]+)?\{([\s\S]+)\}$/);
        if (lamM) {
            return {
                __cppLambda: true,
                params: parseParamList(lamM[1]),
                isBlock: true,
                bodyStmts: parseStatements(lamM[2], false),
                scope: sc
            };
        }

        // En dış parantez
        if (expr.startsWith('(') && expr.endsWith(')') && findMatchingOpen(expr, '(', ')') === 0) {
            return evalExpr(expr.slice(1, -1), sc);
        }

        // Üçlü operatör: c ? a : b
        const qT = findTopToken(expr, ['?']);
        if (qT) {
            const restTern = expr.slice(qT.idx + 1);
            const colT = findTopToken(restTern, [':']);
            if (colT) {
                return unwrapRaw(evalExpr(expr.slice(0, qT.idx), sc))
                    ? evalExpr(restTern.slice(0, colT.idx), sc)
                    : evalExpr(restTern.slice(colT.idx + 1), sc);
            }
        }

        // Mantıksal: || -> && -> !
        const orT = findTopToken(expr, ['||']);
        if (orT) return Boolean(unwrapRaw(evalExpr(expr.slice(0, orT.idx), sc))) || Boolean(unwrapRaw(evalExpr(expr.slice(orT.idx + 2), sc)));
        const andT = findTopToken(expr, ['&&']);
        if (andT) return Boolean(unwrapRaw(evalExpr(expr.slice(0, andT.idx), sc))) && Boolean(unwrapRaw(evalExpr(expr.slice(andT.idx + 2), sc)));
        if (expr.startsWith('!') && expr[1] !== '=') return !Boolean(unwrapRaw(evalExpr(expr.slice(1), sc)));

        // Karşılaştırmalar
        const cmpT = findTopToken(expr, ['==', '!=', '<=', '>=', '<', '>']);
        if (cmpT) {
            const uL = unwrapRaw(evalExpr(expr.slice(0, cmpT.idx), sc));
            const uR = unwrapRaw(evalExpr(expr.slice(cmpT.idx + cmpT.token.length), sc));
            const eq = (a, b) => {
                if (a && b && a.__cppEnum && b.__cppEnum) return a.__cppEnum === b.__cppEnum && a.value === b.value;
                return a === b;
            };
            if (cmpT.token === '==') return eq(uL, uR);
            if (cmpT.token === '!=') return !eq(uL, uR);
            if (cmpT.token === '<') return unwrapNum(uL) < unwrapNum(uR);
            if (cmpT.token === '<=') return unwrapNum(uL) <= unwrapNum(uR);
            if (cmpT.token === '>') return unwrapNum(uL) > unwrapNum(uR);
            if (cmpT.token === '>=') return unwrapNum(uL) >= unwrapNum(uR);
        }

        // Toplama & Çıkarma
        const addT = findTopToken(expr, ['+', '-'], true);
        if (addT) {
            const rL = evalExpr(expr.slice(0, addT.idx), sc);
            const rR = evalExpr(expr.slice(addT.idx + 1), sc);
            const uL = unwrapRaw(rL), uR = unwrapRaw(rR);
            if (addT.token === '+') {
                if (typeof uL === 'string' || typeof uR === 'string') return formatCppVal(rL) + formatCppVal(rR);
                const sum = unwrapNum(rL) + unwrapNum(rR);
                return (isCppFloat(rL) || isCppFloat(rR)) ? makeDouble(sum) : sum;
            }
            const diff = unwrapNum(rL) - unwrapNum(rR);
            return (isCppFloat(rL) || isCppFloat(rR)) ? makeDouble(diff) : diff;
        }

        // Çarpma, Bölme, Mod
        const mulT = findTopToken(expr, ['*', '/', '%'], true);
        if (mulT) {
            const rL = evalExpr(expr.slice(0, mulT.idx), sc);
            const rR = evalExpr(expr.slice(mulT.idx + 1), sc);
            const v1 = unwrapNum(rL), v2 = unwrapNum(rR);
            const hasF = isCppFloat(rL) || isCppFloat(rR);
            if (mulT.token === '*') { const p = v1 * v2; return hasF ? makeDouble(p) : p; }
            if (v2 === 0) throw cppErr('SIGFPE: Division by zero');
            if (mulT.token === '/') return hasF ? makeDouble(v1 / v2) : Math.trunc(v1 / v2);
            if (mulT.token === '%') return v1 % v2;
        }

        // sizeof(...)
        const szM = expr.match(/^sizeof\s*\(\s*([^)]+)\s*\)$/);
        if (szM) {
            const inner = szM[1].replace(/^std::/, '').trim();
            const sizes = { int: 4, float: 4, double: 8, char: 1, bool: 1, 'long long': 8, short: 2 };
            if (sizes[inner]) return sizes[inner];
            const vf = getVar(sc, inner);
            if (vf.found) {
                if (Array.isArray(vf.value)) return vf.value.length * 4;
                if (isCppFloat(vf.value)) return 8;
                return 4;
            }
            return 4;
        }

        // C-style cast: (int)x
        const castM = expr.match(/^\(\s*(int|double|float|char)\s*\)\s*([\s\S]+)$/);
        if (castM) {
            const v = evalExpr(castM[2], sc);
            if (castM[1] === 'int') return Math.trunc(unwrapNum(v));
            return makeDouble(unwrapNum(v));
        }

        // Tekli - / + / & / *
        if (expr.startsWith('-') && expr.length > 1) {
            const v = evalExpr(expr.slice(1), sc);
            return isCppFloat(v) ? makeDouble(-v.value) : -unwrapNum(v);
        }
        if (expr.startsWith('&') && /^[A-Za-z_]\w*$/.test(expr.slice(1).trim())) {
            const vName = expr.slice(1).trim();
            const f = getVar(sc, vName);
            if (!f.found) throw cppErr(`error: '${vName}' was not declared in this scope`);
            return { __cppPtr: true, addr: nextPtrAddr += 4, owner: f.owner, targetVar: vName };
        }
        if (expr.startsWith('*')) {
            const ptr = evalExpr(expr.slice(1).trim(), sc);
            if (ptr === null || ptr === undefined) throw cppErr('SIGSEGV: Null pointer dereference');
            if (ptr.__dangling) throw cppErr('SIGSEGV: Use-after-free dangling pointer');
            if (ptr.__cppSmartPtr) return ptr.target;
            if (ptr.__cppPtr) return ptr.arrRef ? ptr.arrRef[ptr.arrIdx] : ptr.owner.vars[ptr.targetVar];
            return ptr;
        }

        // Sabitler & String/Char
        if (expr === 'true') return true;
        if (expr === 'false') return false;
        if (expr === 'nullptr' || expr === 'NULL') return null;
        if (expr.startsWith('"') && expr.endsWith('"')) {
            return expr.slice(1, -1).replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : (c === 't' ? '    ' : (c === 'r' ? '\r' : c))));
        }
        if (expr.startsWith("'") && expr.endsWith("'")) {
            const ch = expr.slice(1, -1);
            return ch === '\\n' ? '\n' : ch;
        }
        if (/^\d+(?:\.\d+)?[fdl]*$/i.test(expr)) {
            const cleanN = expr.replace(/[fdl]+$/i, '');
            return expr.includes('.') ? makeDouble(parseFloat(cleanN)) : parseInt(cleanN, 10);
        }

        // Braced initializer { 10, 20, 30 }
        if (expr.startsWith('{') && expr.endsWith('}') && findMatchingOpen(expr, '{', '}') === 0) {
            const inner = expr.slice(1, -1).trim();
            return inner ? splitTopLevel(inner, ',').map(e => evalExpr(e, sc)) : [];
        }

        // new ifadeleri
        if (/^new\s+/.test(expr)) {
            const arrM = expr.match(/^new\s+(int|double|float|string|bool)\s*\[\s*([^\]]+)\s*\]$/);
            if (arrM) {
                const sz = unwrapNum(evalExpr(arrM[2], sc));
                return { __cppPtr: true, __allocId: nextAllocId++, addr: nextPtrAddr += 8, arrRef: Array.from({ length: Math.max(0, sz) }, () => 0), arrIdx: 0 };
            }
            const objM = expr.match(/^new\s+([A-Za-z_]\w*)(?:<[^>]+>)?\s*(?:\(([^)]*)\))?$/);
            if (objM) {
                const args = (objM[2] && objM[2].trim()) ? splitTopLevel(objM[2], ',') : [];
                const inst = typesMap[objM[1]] ? instantiateType(objM[1], args, sc) : (args[0] ? evalExpr(args[0], sc) : 0);
                return { __cppPtr: true, __allocId: nextAllocId++, addr: nextPtrAddr += 8, owner: { vars: { val: inst } }, targetVar: 'val' };
            }
        }

        // Fonksiyon/Metot çağrısı
        if (expr.endsWith(')')) {
            const op = findMatchingOpen(expr, '(', ')');
            if (op > 0) {
                const callee = expr.slice(0, op).trim();
                const inner = expr.slice(op + 1, -1).trim();
                return callMethodOrStatic(callee, inner ? splitTopLevel(inner, ',') : [], sc);
            }
        }

        // İndeksleme: arr[i] / vec[i] / map[key]
        if (expr.endsWith(']')) {
            const ob = findMatchingOpen(expr, '[', ']');
            if (ob > 0) {
                const obj = evalExpr(expr.slice(0, ob).trim(), sc);
                const key = unwrapRaw(evalExpr(expr.slice(ob + 1, -1).trim(), sc));
                if (obj && obj.__cppMap) return Object.prototype.hasOwnProperty.call(obj.map, String(key)) ? obj.map[String(key)] : 0;
                if (obj && obj.__cppPtr && obj.arrRef) return obj.arrRef[Number(key)];
                const arr = Array.isArray(obj) ? obj : (obj && obj.__cppVec ? obj.items : null);
                if (arr) {
                    const ix = Number(key);
                    if (ix < 0 || ix >= arr.length) throw cppErr('std::out_of_range: index out of bounds');
                    return arr[ix];
                }
            }
        }

        // Enum veya Static Üye :: (EnumAdi::Uye, Sayac::toplam)
        if (expr.includes('::') && !expr.startsWith('std::')) {
            const pts = expr.split('::');
            const mName = pts.pop();
            const eName = pts.join('::');
            if (enumsMap[eName] && Object.prototype.hasOwnProperty.call(enumsMap[eName], mName)) {
                return enumsMap[eName][mName];
            }
            if (typesMap[eName] && typesMap[eName].statics && Object.prototype.hasOwnProperty.call(typesMap[eName].statics, mName)) {
                return typesMap[eName].statics[mName];
            }
        }

        // Özellik erişimi: obj.prop veya ptr->prop
        const acc = findLastTopAccessor(expr);
        if (acc) {
            const targetExpr = expr.slice(0, acc.idx).trim();
            const prop = expr.slice(acc.idx + acc.op.length).trim();
            if (/^[A-Za-z_]\w*$/.test(prop)) {
                let obj = evalExpr(targetExpr, sc);
                if (acc.op === '->') {
                    if (obj === null || obj === undefined) throw cppErr('SIGSEGV: Null pointer dereference');
                    if (obj.__dangling) throw cppErr('SIGSEGV: Use-after-free dangling pointer');
                    if (obj.__cppSmartPtr) obj = obj.target;
                    else if (obj.__cppPtr) obj = obj.owner.vars[obj.targetVar];
                }
                if (obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, prop)) return obj[prop];
                throw cppErr(`error: '${targetExpr}' has no member named '${prop}'`);
            }
        }

        const vf = getVar(sc, expr);
        if (vf.found) return vf.value;
        if (/^[A-Za-z_]\w*$/.test(expr)) throw cppErr(`error: '${expr}' was not declared in this scope`);
        throw cppErr(`error: expected primary-expression before '${expr}'`);
    }

    function execSimpleStmt(raw, scope, state) {
        const s = raw.trim();
        if (!s) return null;
        if (s === 'break') { if (!state.inLoop && !state.inSwitch) throw cppErr("error: break statement not within loop or switch"); return { type: 'break' }; }
        if (s === 'continue') { if (!state.inLoop) throw cppErr("error: continue statement not within a loop"); return { type: 'continue' }; }
        if (s === 'return') return { type: 'return', value: null };
        if (/^return\s+/.test(s)) return { type: 'return', value: evalExpr(s.slice(7), scope) };
        if (/^throw\s+/.test(s)) {
            const exObj = evalExpr(s.slice(6), scope);
            const msg = exObj && exObj.msg ? exObj.msg : String(unwrapRaw(exObj));
            const e = new Error(msg);
            e.isCppThrown = true;
            e.cppExObj = exObj && exObj.__cppEx ? exObj : { __cppEx: true, msg };
            throw e;
        }
        if (/^delete\s*\[\s*\]\s*/.test(s)) {
            const target = s.replace(/^delete\s*\[\s*\]\s*/, '').trim();
            const f = getVar(scope, target);
            if (f.found) f.owner.vars[target] = null;
            return null;
        }
        if (/^delete\s+/.test(s)) {
            const target = s.slice(7).trim();
            const ptr = evalExpr(target, scope);
            if (ptr === null) return null;
            if (ptr && ptr.__dangling) throw cppErr('Runtime: double free detected (SIGABRT)');
            if (ptr && ptr.__allocId) {
                if (freedAllocIds.has(ptr.__allocId)) throw cppErr('Runtime: double free detected (SIGABRT)');
                freedAllocIds.add(ptr.__allocId);
            }
            if (ptr && ptr.__cppPtr && ptr.owner && ptr.owner.vars) {
                const inner = ptr.owner.vars[ptr.targetVar];
                if (inner && inner.__cppObj) invokeDestructor(inner);
                ptr.owner.vars[ptr.targetVar] = null;
            }
            if (/^[A-Za-z_]\w*$/.test(target)) {
                const f = getVar(scope, target);
                if (f.found) f.owner.vars[target] = { __cppPtr: true, __dangling: true, __allocId: ptr && ptr.__allocId };
            }
            return null;
        }

        // std::cout << ...
        if (/^(?:std::)?cout\s*<</.test(s)) {
            const after = s.replace(/^(?:std::)?cout\s*<<\s*/, '');
            const parts = splitTopLevel(after, '<<');
            parts.forEach(pt => {
                const p = pt.trim();
                if (p === 'std::endl' || p === 'endl') flushCoutLine();
                else appendCoutText(formatCppVal(evalExpr(p, scope)));
            });
            return null;
        }
        // std::cin >> ...
        if (/^(?:std::)?cin\s*>>/.test(s)) {
            const after = s.replace(/^(?:std::)?cin\s*>>\s*/, '');
            splitTopLevel(after, '>>').forEach(vName => {
                const vn = vName.trim();
                const tok = popCinToken();
                const cur = getVar(scope, vn);
                const nt = (cur.found && cur.owner.numTypes && cur.owner.numTypes[vn]) || '';
                if (/^(?:int|long|short)/.test(nt) && /^[+-]?\d+$/.test(tok)) assignVar(scope, vn, parseInt(tok, 10));
                else if (/^(?:double|float)/.test(nt) && !isNaN(Number(tok))) assignVar(scope, vn, makeDouble(Number(tok)));
                else assignVar(scope, vn, tok);
            });
            return null;
        }

        // Stream'e yazma: outFile << ...;
        const streamTok = findTopToken(s, ['<<']);
        if (streamTok) {
            const lhs = s.slice(0, streamTok.idx).trim();
            const obj = evalExpr(lhs, scope);
            if (obj && obj.__cppOfstream) {
                const parts = splitTopLevel(s.slice(streamTok.idx + 2).trim(), '<<');
                parts.forEach(pt => {
                    const p = pt.trim();
                    vfs[obj.path] = (vfs[obj.path] || '') + ((p === 'std::endl' || p === 'endl') ? '\n' : formatCppVal(evalExpr(p, scope)));
                });
                return null;
            }
        }

        // ++ / --
        const incM = s.match(/^([A-Za-z_]\w*)(\+\+|--)$/) || s.match(/^(\+\+|--)([A-Za-z_]\w*)$/);
        if (incM) {
            const isPre = incM[1] === '++' || incM[1] === '--';
            const op = isPre ? incM[1] : incM[2];
            const vn = isPre ? incM[2] : incM[1];
            const cur = getVar(scope, vn);
            if (!cur.found) throw cppErr(`error: '${vn}' was not declared in this scope`);
            const next = unwrapNum(cur.value) + (op === '++' ? 1 : -1);
            assignVar(scope, vn, isCppFloat(cur.value) ? makeDouble(next) : next);
            return null;
        }

        // Çoklu değişken bildirimi: int a = 9, b = 4; veya int x = 1, y;
        {
            const multiM = s.match(/^((?:(?:const|constexpr|static|unsigned|long|short)\s+)*(?:std::string|string|int|double|float|char|bool|long\s+long))\s+([\s\S]+)$/);
            if (multiM) {
                const declParts = splitTopLevel(multiM[2], ',');
                if (declParts.length > 1) {
                    const baseType = multiM[1].trim();
                    declParts.forEach(part => execSimpleStmt(`${baseType} ${part}`, scope, state));
                    return null;
                }
            }
        }

        // Atama: =, +=, -=, *=, /=
        const eqT = findTopToken(s, ['+=', '-=', '*=', '/=', '%=', '=']);
        if (eqT) {
            const lhs = s.slice(0, eqT.idx).trim();
            const rhs = s.slice(eqT.idx + eqT.token.length).trim();
            let val = evalExpr(rhs, scope);

            if (eqT.token === '=') {
                const cleaned = lhs.replace(/^(?:(?:const|constexpr|static|mutable)\s+)+/, '').trim();
                // Out-of-class static definition: int Sayac::toplam = 0;
                const staticDefM = cleaned.match(/^[A-Za-z_][\w:<>,*&\s]*\s+([A-Za-z_]\w*)::([A-Za-z_]\w*)$/);
                if (staticDefM && typesMap[staticDefM[1]]) {
                    typesMap[staticDefM[1]].statics[staticDefM[2]] = val;
                    return null;
                }
                // *ptr = val
                if (cleaned.startsWith('*')) {
                    const ptr = evalExpr(cleaned.slice(1).trim(), scope);
                    if (ptr === null || ptr === undefined) throw cppErr('SIGSEGV: Null pointer dereference');
                    if (ptr.__cppPtr) {
                        if (ptr.arrRef) ptr.arrRef[ptr.arrIdx] = val;
                        else ptr.owner.vars[ptr.targetVar] = val;
                    }
                    return null;
                }
                // arr[i] = val veya map[k] = val
                if (cleaned.endsWith(']') && !/\bint\b|\bdouble\b|\bstring\b|\bbool\b|\bchar\b|\bauto\b/.test(cleaned.slice(0, cleaned.indexOf('[')))) {
                    const ob = findMatchingOpen(cleaned, '[', ']');
                    if (ob > 0) {
                        const target = evalExpr(cleaned.slice(0, ob).trim(), scope);
                        const k = unwrapRaw(evalExpr(cleaned.slice(ob + 1, -1).trim(), scope));
                        if (target && target.__cppMap) target.map[String(k)] = val;
                        else if (target && target.__cppPtr && target.arrRef) target.arrRef[Number(k)] = val;
                        else if (Array.isArray(target)) target[Number(k)] = val;
                        else if (target && target.__cppVec) target.items[Number(k)] = val;
                        return null;
                    }
                }
                // obj.prop = val veya ptr->prop = val
                const acc = findLastTopAccessor(cleaned);
                if (acc) {
                    let obj = evalExpr(cleaned.slice(0, acc.idx).trim(), scope);
                    const prop = cleaned.slice(acc.idx + acc.op.length).trim();
                    if (acc.op === '->') {
                        if (!obj) throw cppErr('SIGSEGV: Null pointer dereference');
                        if (obj.__cppSmartPtr) obj = obj.target;
                    }
                    if (obj && typeof obj === 'object') obj[prop] = val;
                    return null;
                }
                // Dizi bildirimi: int dizi[3] = {10, 20, 30};
                const arrDeclM = cleaned.match(/^(?:(?:std::)?[A-Za-z_][\w:]*)\s+([A-Za-z_]\w*)\s*\[\s*\d*\s*\]$/);
                if (arrDeclM) {
                    declareVar(scope, arrDeclM[1], val);
                    return null;
                }
                // Değişken bildirimi: Type [&|*] varName = rhs
                const declM = cleaned.match(/^([A-Za-z_][\w:<>,*&\s]*?)\s+([*&]*[A-Za-z_]\w*)$/);
                if (declM) {
                    const tTok = declM[1].replace(/^std::/, '').trim();
                    const vName = declM[2].replace(/^[*&]+/, '');
                    if (/^(?:double|float)\b/.test(tTok) && typeof val === 'number') val = makeDouble(val);
                    const vecInitM = tTok.match(/^vector\s*<([^>]+)>$/);
                    if (vecInitM && Array.isArray(val)) {
                        const elemT = vecInitM[1].replace(/^std::/, '').trim();
                        const wrapped = val.map(el => {
                            if (Array.isArray(el) && typesMap[elemT]) {
                                const obj = instantiateType(elemT, [], scope);
                                const keys = Object.keys(obj).filter(k => !k.startsWith('__'));
                                keys.forEach((k, idx) => { if (idx < el.length) obj[k] = el[idx]; });
                                return obj;
                            }
                            return el;
                        });
                        val = { __cppVec: true, items: wrapped };
                    }
                    if (/^set\s*</.test(tTok) && Array.isArray(val)) {
                        val = { __cppSet: true, items: [...new Set(val.map(unwrapRaw))] };
                    }
                    if (/^unique_ptr\s*</.test(tTok) && !(val && val.__cppSmartPtr)) {
                        val = { __cppSmartPtr: 'unique', type: tTok, target: val && val.__cppPtr ? val.owner.vars[val.targetVar] : val, refCount: 1 };
                    }
                    declareVar(scope, vName, val, tTok);
                    return null;
                }
                const cur = getVar(scope, cleaned);
                if (cur.found && isCppFloat(cur.value) && typeof val === 'number') val = makeDouble(val);
                assignVar(scope, cleaned, val);
                return null;
            }
            // Bileşik atama
            const acc = findLastTopAccessor(lhs);
            if (acc) {
                const obj = evalExpr(lhs.slice(0, acc.idx).trim(), scope);
                const prop = lhs.slice(acc.idx + acc.op.length).trim();
                const oldV = obj[prop];
                obj[prop] = computeComp(oldV, eqT.token, val);
                return null;
            }
            const cur = getVar(scope, lhs);
            if (!cur.found) throw cppErr(`error: '${lhs}' was not declared in this scope`);
            assignVar(scope, lhs, computeComp(cur.value, eqT.token, val));
            return null;
        }

        // Başlangıç değeri verilmemiş bildirim veya kurucu çağrısı:
        // 1) std::vector<int> v = {1,2}; yakalanır; burada int x; veya Nokta n(3, 4); veya std::ofstream out("a.txt");
        const bareArr = s.match(/^(?:int|double|float|bool|char)\s+([A-Za-z_]\w*)\s*\[\s*(\d+)\s*\]$/);
        if (bareArr) { declareVar(scope, bareArr[1], Array.from({ length: Number(bareArr[2]) }, () => 0)); return null; }

        const ctorCallDecl = s.match(/^(?:const\s+)?([A-Za-z_][\w:<>,]*)\s+([A-Za-z_]\w*)\s*\(([\s\S]*)\)$/);
        if (ctorCallDecl && ctorCallDecl[1] !== 'return') {
            const rawT = ctorCallDecl[1].replace(/^std::/, '').trim();
            const vName = ctorCallDecl[2];
            const args = ctorCallDecl[3].trim() ? splitTopLevel(ctorCallDecl[3], ',') : [];
            if (rawT === 'ofstream') {
                const p = String(unwrapRaw(evalExpr(args[0] || '""', scope)));
                vfs[p] = '';
                declareVar(scope, vName, { __cppOfstream: true, path: p });
                return null;
            }
            if (rawT === 'ifstream') {
                const p = String(unwrapRaw(evalExpr(args[0] || '""', scope)));
                const exists = Object.prototype.hasOwnProperty.call(vfs, p);
                const lines = exists ? String(vfs[p]).split('\n') : [];
                if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
                declareVar(scope, vName, { __cppIfstream: true, path: p, isOpen: exists, lines, lineIdx: 0 });
                return null;
            }
            const cleanT = rawT.replace(/<[^>]+>$/, '');
            const baseT = typesMap[cleanT] ? cleanT : cleanT.split('::').pop();
            if (typesMap[baseT]) {
                declareVar(scope, vName, instantiateType(baseT, args, scope));
                return null;
            }
        }

        const bareDecl = s.match(/^([A-Za-z_][\w:<>,*\s]*?)\s+([*&]*[A-Za-z_]\w*)$/);
        if (bareDecl && !['return', 'throw', 'delete'].includes(bareDecl[1].trim())) {
            const rawT = bareDecl[1].replace(/^(?:const|static|constexpr)\s+/, '').replace(/^std::/, '').trim();
            const vName = bareDecl[2].replace(/^[*&]+/, '');
            const baseT = rawT.replace(/<[^>]+>$/, '');
            if (typesMap[baseT]) declareVar(scope, vName, instantiateType(baseT, [], scope));
            else declareVar(scope, vName, initDefaultForType(rawT), rawT);
            return null;
        }

        evalExpr(s, scope);
        return null;
    }

    function computeComp(oldV, op, rV) {
        if (op === '+=' && (typeof unwrapRaw(oldV) === 'string' || typeof unwrapRaw(rV) === 'string')) {
            return formatCppVal(oldV) + formatCppVal(rV);
        }
        const a = unwrapNum(oldV), b = unwrapNum(rV), f = isCppFloat(oldV) || isCppFloat(rV);
        let res = a;
        if (op === '+=') res = a + b; else if (op === '-=') res = a - b;
        else if (op === '*=') res = a * b; else if (op === '/=') { if (b === 0) throw cppErr('SIGFPE: Division by zero'); res = f ? a / b : Math.trunc(a / b); }
        else if (op === '%=') res = a % b;
        return f ? makeDouble(res) : res;
    }

    function execBlock(stmts, scope, state) {
        let sig = null;
        try {
            for (const st of stmts) {
                if (st.kind === 'typeDecl' || st.kind === 'enumDecl') registerTypeDecl(st);
                else if (st.kind === 'funcDecl') {
                    if (!funcsMap[st.name]) funcsMap[st.name] = [];
                    funcsMap[st.name].push({ name: st.name, params: parseParamList(st.paramsStr), body: st.body });
                } else if (st.kind === 'simple') {
                    sig = execSimpleStmt(st.text, scope, state);
                    if (sig) return sig;
                } else if (st.kind === 'block') {
                    sig = execBlock(st.body, createScope(scope), state);
                    if (sig) return sig;
                } else if (st.kind === 'if') {
                    let matched = false;
                    for (const br of st.branches) {
                        if (unwrapRaw(evalExpr(br.cond, scope))) {
                            sig = execBlock(br.body, createScope(scope), state);
                            matched = true;
                            if (sig) return sig;
                            break;
                        }
                    }
                    if (!matched && st.elseBody) {
                        sig = execBlock(st.elseBody, createScope(scope), state);
                        if (sig) return sig;
                    }
                } else if (st.kind === 'while') {
                    let guard = 0;
                    while (unwrapRaw(evalExpr(st.hdr, scope))) {
                        if (++guard > 2000) throw cppErr('Runtime: Maximum loop iteration limit exceeded.');
                        sig = execBlock(st.body, createScope(scope), { ...state, inLoop: true });
                        if (sig && sig.type === 'break') break;
                        if (sig && sig.type === 'return') return sig;
                    }
                } else if (st.kind === 'doWhile') {
                    let guard = 0;
                    do {
                        if (++guard > 2000) throw cppErr('Runtime: Maximum loop iteration limit exceeded.');
                        sig = execBlock(st.body, createScope(scope), { ...state, inLoop: true });
                        if (sig && sig.type === 'break') break;
                        if (sig && sig.type === 'return') return sig;
                    } while (unwrapRaw(evalExpr(st.cond, scope)));
                } else if (st.kind === 'for') {
                    const fScope = createScope(scope);
                    const topCol = findTopToken(st.hdr, [':']);
                    if (topCol && !st.hdr.slice(topCol.idx, topCol.idx + 2).startsWith('::')) {
                        const lhs = st.hdr.slice(0, topCol.idx).trim();
                        const rhs = st.hdr.slice(topCol.idx + 1).trim();
                        const vName = lhs.split(/\s+/).pop().replace(/^[*&]+/, '');
                        const col = evalExpr(rhs, fScope);
                        const items = Array.isArray(col) ? col : (col && col.__cppVec ? col.items : (col && col.__cppSet ? col.items : []));
                        for (const item of items) {
                            const lScope = createScope(fScope);
                            declareVar(lScope, vName, item);
                            sig = execBlock(st.body, lScope, { ...state, inLoop: true });
                            if (sig && sig.type === 'break') break;
                            if (sig && sig.type === 'return') return sig;
                        }
                    } else {
                        const parts = splitTopLevel(st.hdr, ';');
                        if (parts[0]) execSimpleStmt(parts[0], fScope, { ...state, inLoop: true });
                        let guard = 0;
                        while (!parts[1] || unwrapRaw(evalExpr(parts[1], fScope))) {
                            if (++guard > 2000) throw cppErr('Runtime: Maximum loop iteration limit exceeded.');
                            sig = execBlock(st.body, createScope(fScope), { ...state, inLoop: true });
                            if (sig && sig.type === 'break') break;
                            if (sig && sig.type === 'return') return sig;
                            if (parts[2]) execSimpleStmt(parts[2], fScope, { ...state, inLoop: true });
                        }
                    }
                    // Block-scoped RAII destructors
                    if (fScope.ownedObjs) for (let oi = fScope.ownedObjs.length - 1; oi >= 0; oi--) invokeDestructor(fScope.ownedObjs[oi]);
                } else if (st.kind === 'switch') {
                    const val = unwrapNum(evalExpr(st.hdr, scope));
                    const rawC = st.body;
                    const caseRe = /\b(case\s+[^:]+|default)\s*:/g;
                    const labels = [];
                    let cm;
                    while ((cm = caseRe.exec(rawC)) !== null) labels.push({ label: cm[1].trim(), start: cm.index + cm[0].length, headerStart: cm.index });
                    let startIdx = -1, defIdx = -1;
                    for (let li = 0; li < labels.length; li++) {
                        if (labels[li].label === 'default') defIdx = li;
                        else {
                            const pv = unwrapNum(evalExpr(labels[li].label.slice(4).trim(), scope));
                            if (pv === val) { startIdx = li; break; }
                        }
                    }
                    if (startIdx === -1) startIdx = defIdx;
                    if (startIdx !== -1) {
                        const endPos = (startIdx + 1 < labels.length) ? labels[startIdx + 1].headerStart : rawC.length;
                        sig = execBlock(parseStatements(rawC.slice(labels[startIdx].start, endPos)), createScope(scope), { ...state, inSwitch: true });
                        if (sig && sig.type === 'return') return sig;
                    }
                } else if (st.kind === 'try') {
                    try {
                        sig = execBlock(st.tryBody, createScope(scope), state);
                        if (sig) return sig;
                    } catch (err) {
                        if (st.catchBody) {
                            const cScope = createScope(scope);
                            if (st.catchVar) declareVar(cScope, st.catchVar, err.cppExObj || { __cppEx: true, msg: err.message });
                            sig = execBlock(st.catchBody, cScope, state);
                            if (sig) return sig;
                        } else throw err;
                    }
                }
            }
        } finally {
            if (scope && scope.ownedObjs && scope !== rootScope) {
                for (let oi = scope.ownedObjs.length - 1; oi >= 0; oi--) invokeDestructor(scope.ownedObjs[oi]);
            }
        }
        return null;
    }

    // 5. PROGRAMI DERLE VE ÇALIŞTIR
    try {
        const allStmts = parseStatements(stripped);
        const execStmts = [];
        allStmts.forEach(st => {
            if (st.kind === 'typeDecl' || st.kind === 'enumDecl') registerTypeDecl(st);
            else if (st.kind === 'funcDecl') {
                const fObj = { name: st.name, params: parseParamList(st.paramsStr), body: st.body };
                if (!funcsMap[st.name]) funcsMap[st.name] = [];
                funcsMap[st.name].push(fObj);
                if (st.nsPrefix) {
                    const qf = `${st.nsPrefix}::${st.name}`;
                    if (!funcsMap[qf]) funcsMap[qf] = [];
                    funcsMap[qf].push(fObj);
                }
            } else execStmts.push(st);
        });
        if (!funcsMap['main'] && execStmts.length === 0 && (Object.keys(funcsMap).length > 0 || Object.keys(typesMap).length > 0)) {
            throw cppErr("error: undefined reference to 'main'");
        }
        execBlock(execStmts, rootScope, { inLoop: false, inFunc: false });
        if (funcsMap['main'] && funcsMap['main'].length > 0) {
            invokeFunction(funcsMap['main'][0], [], rootScope, null);
        }
        if (curLineBuf.length > 0) flushCoutLine();

        if (outLines.length > 0) {
            outLines.forEach(line => {
                outputConsole.innerHTML += `<div class="term-line term-out" style="color:#e2e8f0; white-space:pre-wrap; margin-bottom:3px;">${escapeHtml(line)}</div>`;
            });
            window.lastRunCodeState = { lang: 'cpp', hasError: false, error: null, output: outLines.join('\n') };
        } else {
            outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8;">[Compilation Finished Successfully. Process returned 0 (0x0).]</div>`;
            window.lastRunCodeState = { lang: 'cpp', hasError: false, error: null, output: 'Compilation Succeeded' };
        }
    } catch (err) {
        reportCppError(err && err.message ? err.message : 'Bilinmeyen C++ derleme/çalışma zamanı hatası');
    }
}

// IDE'deki iframe çalışma zamanı JS hatalarını dinle ve doğrulama durumuna işle
window.addEventListener('message', function(e) {
    if (e.data && (e.data.type === 'codplus_iframe_runtime_error' || e.data.type === 'js_error')) {
        const currentLang = (typeof getLanguageKey === 'function')
            ? getLanguageKey((typeof selectedLang !== 'undefined' && selectedLang) || (typeof userProfile !== 'undefined' && userProfile && userProfile.selectedLanguage) || 'html')
            : 'html';
        window.lastRunCodeState = {
            lang: currentLang,
            source: e.data.source || 'lesson',
            hasError: true,
            error: String(e.data.message || 'JavaScript çalışma zamanı hatası'),
            output: ''
        };
    }
});

let currentLessonAttempts = 0;

function stripCodeComments(code, langKey) {
    if (!code) return "";
    let cleaned = sanitizeAutoTaskHtmlComment(code)
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/(^|[\s;{}()])\/\/.*$/gm, "$1");
    if (langKey === "sql") {
        cleaned = cleaned.replace(/--.*$/gm, "");
    }
    if (langKey === "python") {
        cleaned = cleaned.replace(/^\s*#.*$/gm, "");
    }
    return cleaned;
}


// ============================================================
// DERS KODU ÇÖZÜM DOĞRULAYICI (DETAILED LESSON VALIDATOR)
// ============================================================
function validateLessonCodeSolution(rawCode, cleanCode, lesson, langKey) {
    if (!cleanCode || !cleanCode.trim()) {
        return { valid: false, error: "Kod alanı boş! Lütfen dersin görevini uygulayan kodu yazın." };
    }

    const code = rawCode.trim();
    const cleanTrimmed = cleanCode.trim();
    const cleanLower = cleanTrimmed.toLowerCase();
    const normalizeSpaces = (str) => String(str || '')
        .toLowerCase()
        .replace(/\s*:\s*/g, ':')
        .replace(/\s+/g, ' ')
        .trim();
    const normCode = normalizeSpaces(code);
    const normClean = normalizeSpaces(cleanTrimmed);
    const mustInclude = lesson.mustInclude || [];

    // 1. HTML Kontrolleri (yorumlar temizlenmiş cleanTrimmed üzerinden yapısal denetlenir; asla cevabı sızdırmaz)
    if (langKey === 'html') {
        const styleBlocks = [];
        cleanTrimmed.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, cssInner) => {
            styleBlocks.push(cssInner);
            return '';
        });
        const styleContent = styleBlocks.join('\n').replace(/\/\*[\s\S]*?\*\//g, '').trim();

        const scriptBlocks = [];
        cleanTrimmed.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (_, jsInner) => {
            scriptBlocks.push(jsInner);
            return '';
        });
        const scriptContent = scriptBlocks.join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;{}()])\/\/.*$/gm, '$1').trim();
        const cssCheckText = styleContent || cleanTrimmed;

        for (let rule of mustInclude) {
            const ruleLower = rule.toLowerCase();
            if (ruleLower === '<!doctype html>') {
                if (!/<!doctype\s+html\s*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Sayfanın en başında belgenin HTML5 olduğunu belirten bildirim satırı eksik." };
                }
            } else if (ruleLower === '<html' || ruleLower === '<html>') {
                if (!/<html\b[^>]*>[\s\S]*?<\/html>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Tüm sayfayı kapsayan ana kök belge etiketi eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<head' || ruleLower === '<head>') {
                if (!/<head\b[^>]*>[\s\S]*?<\/head>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Sayfanın başlık ve ayar bilgilerini tutan üst veri bölümü eksik veya kapatılmamış." };
                }
            } else if (ruleLower === 'charset') {
                if (!/<meta\b[^>]*\bcharset\s*=\s*['"]?utf-8['"]?[^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Türkçe karakterlerin sorunsuz görünmesi için karakter kodlama bildirimi eksik." };
                }
            } else if (ruleLower === '<title' || ruleLower === '<title>') {
                if (!/<title\b[^>]*>[^<]+<\/title>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Tarayıcı sekmesinde görünecek sayfa başlığı bölümü eksik veya boş bırakılmış." };
                }
            } else if (ruleLower === '<body' || ruleLower === '<body>') {
                if (!/<body\b[^>]*>[\s\S]*?<\/body>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Kullanıcının ekranda gördüğü tüm içeriği kapsayan gövde bölümü eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<h1' || ruleLower === '<h1>') {
                if (!/<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Görevde istenen ana başlık etiketi eksik veya doğru kapatılmamış. Teori kartındaki yapıyı inceleyin." };
                }
            } else if (ruleLower === '<h2' || ruleLower === '<h2>') {
                if (!/<h2\b[^>]*>[\s\S]*?<\/h2>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Alt başlık hiyerarşisini temsil eden ikinci düzey başlık etiketi eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<p' || ruleLower === '<p>') {
                if (!/<p\b[^>]*>[\s\S]*?<\/p>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Görevde istenen paragraf etiketi eksik veya doğru kapatılmamış. Teori bölümünü gözden geçirin." };
                }
            } else if (ruleLower === '<br') {
                if (!/<br\b[^>]*\/?>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Metin içinde alt satıra geçiş sağlayan boş satır etiketi eksik." };
                }
            } else if (ruleLower === '<hr') {
                if (!/<hr\b[^>]*\/?>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Bölümleri birbirinden yatay çizgiyle ayıran etiket eksik." };
                }
            } else if (ruleLower === '<pre') {
                if (!/<pre\b[^>]*>[\s\S]*?<\/pre>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Boşluk ve satır sonlarını koruyan ön biçimli metin bloğu eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<b' || ruleLower === '<b>' || ruleLower === '</b>' || ruleLower === '<strong') {
                if (!/<(b|strong)\b[^>]*>[\s\S]*?<\/(b|strong)>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Metni kalınlaştırmak veya anlamsal olarak vurgulamak için gereken etiket eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<em' || ruleLower === '<i') {
                if (!/<(em|i)\b[^>]*>[\s\S]*?<\/(em|i)>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Metne eğik vurgu kazandıran etiket eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<mark') {
                if (!/<mark\b[^>]*>[\s\S]*?<\/mark>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Metnin altını fosforlu şekilde işaretleyen vurgu etiketi eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<del') {
                if (!/<del\b[^>]*>[\s\S]*?<\/del>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Üstü çizili silinmiş metin etiketi eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<ul' || ruleLower === '<ul>') {
                if (!/<ul\b[^>]*>[\s\S]*?<\/ul>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Sırasız liste kapsayıcı etiketi eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<ol' || ruleLower === '<ol>') {
                if (!/<ol\b[^>]*>[\s\S]*?<\/ol>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Sıralı (numaralı) liste kapsayıcı etiketi eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<li' || ruleLower === '<li>') {
                if (!/<li\b[^>]*>[\s\S]*?<\/li>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Liste içine en az bir liste öğesi etiketi eklemelisiniz." };
                }
            } else if (ruleLower === '<dl') {
                if (!/<dl\b[^>]*>[\s\S]*?<\/dl>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Tanım listesi kapsayıcı etiketi eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<a' || ruleLower === 'href=') {
                if (!/<a\b[^>]*\bhref\s*=\s*['"][^'"]+['"][^>]*>[\s\S]*?<\/a>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Bağlantı etiketi veya yönlendirme adresi özniteliği eksik." };
                }
            } else if (ruleLower === 'target=') {
                if (!/<a\b[^>]*\btarget\s*=\s*['"][^'"]+['"][^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Bağlantının hangi sekmede açılacağını belirleyen hedef özniteliği eksik." };
                }
            } else if (ruleLower === '<img' || ruleLower === 'src=') {
                if (!/<img\b[^>]*\bsrc\s*=\s*['"][^'"]+['"][^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Görsel etiketi veya görsel kaynak yolu özniteliği eksik." };
                }
            } else if (ruleLower === 'alt=') {
                if (!/<img\b[^>]*\balt\s*=\s*['"][^'"]+['"][^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Görsel için erişilebilir alternatif açıklama metni özniteliği eksik." };
                }
            } else if (ruleLower === '<figure') {
                if (!/<figure\b[^>]*>[\s\S]*?<\/figure>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Görseli altyazıyla birlikte saran anlamsal medya kapsayıcısı eksik." };
                }
            } else if (ruleLower === '<figcaption') {
                if (!/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Görsel altı açıklama başlığı etiketi eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<div' || ruleLower === '</div>') {
                if (!/<div\b[^>]*>[\s\S]*?<\/div>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Blok kapsayıcı etiketi eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<span' || ruleLower === '</span>') {
                if (!/<span\b[^>]*>[\s\S]*?<\/span>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Satır içi gruplama etiketi eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<header' || ruleLower === '</header>') {
                if (!/<header\b[^>]*>[\s\S]*?<\/header>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Sayfanın üst alanını tanımlayan semantik kapsayıcı etiketi eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<nav') {
                if (!/<nav\b[^>]*>[\s\S]*?<\/nav>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Sayfa gezinme bağlantılarını kapsayan semantik menü alanı eksik." };
                }
            } else if (ruleLower === '<main') {
                if (!/<main\b[^>]*>[\s\S]*?<\/main>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Sayfanın birincil ana içeriğini saran semantik bölge eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<section') {
                if (!/<section\b[^>]*>[\s\S]*?<\/section>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "İçeriği tematik bölümlere ayıran semantik kısım etiketi eksik." };
                }
            } else if (ruleLower === '<article') {
                if (!/<article\b[^>]*>[\s\S]*?<\/article>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Bağımsız yayınlanabilen içerik parçasını saran semantik etiket eksik." };
                }
            } else if (ruleLower === '<aside') {
                if (!/<aside\b[^>]*>[\s\S]*?<\/aside>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Yan içerik veya ek bilgi kutusunu tanımlayan semantik etiket eksik." };
                }
            } else if (ruleLower === '<footer') {
                if (!/<footer\b[^>]*>[\s\S]*?<\/footer>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Sayfanın en altındaki telif/bilgi alanını saran semantik etiket eksik." };
                }
            } else if (ruleLower === '<table' || ruleLower === '<table>') {
                if (!/<table\b[^>]*>[\s\S]*?<\/table>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Tablo kapsayıcı etiketi eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<caption') {
                if (!/<caption\b[^>]*>[\s\S]*?<\/caption>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Tablonun genel başlık açıklamasını belirten etiket eksik." };
                }
            } else if (ruleLower === '<thead') {
                if (!/<thead\b[^>]*>[\s\S]*?<\/thead>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Tablo başlık satırlarını gruplayan semantik bölüm eksik." };
                }
            } else if (ruleLower === '<tbody') {
                if (!/<tbody\b[^>]*>[\s\S]*?<\/tbody>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Tablo gövde verilerini gruplayan semantik bölüm eksik." };
                }
            } else if (ruleLower === '<tfoot') {
                if (!/<tfoot\b[^>]*>[\s\S]*?<\/tfoot>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Tablo özet veya alt toplam satırını gruplayan semantik bölüm eksik." };
                }
            } else if (ruleLower === '<tr' || ruleLower === '<tr>') {
                if (!/<tr\b[^>]*>[\s\S]*?<\/tr>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Tablo içinde en az bir satır etiketi tanımlamalısınız." };
                }
            } else if (ruleLower === '<th') {
                if (!/<th\b[^>]*>[\s\S]*?<\/th>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Tablo sütun başlığı hücresi etiketi eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<td' || ruleLower === '<td>') {
                if (!/<td\b[^>]*>[\s\S]*?<\/td>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Tablo satırı içine en az bir veri hücresi etiketi eklemelisiniz." };
                }
            } else if (ruleLower === 'colspan') {
                if (!/<(?:th|td)\b[^>]*\bcolspan\s*=\s*['"]?\d+['"]?[^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Birden fazla sütunu tek hücrede birleştiren öznitelik eksik." };
                }
            } else if (ruleLower === 'rowspan') {
                if (!/<(?:th|td)\b[^>]*\browspan\s*=\s*['"]?\d+['"]?[^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Birden fazla satırı dikeyde birleştiren öznitelik eksik." };
                }
            } else if (ruleLower === '<form' || ruleLower === '<form>') {
                if (!/<form\b[^>]*>[\s\S]*?<\/form>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Form kapsayıcı etiketi eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<label') {
                if (!/<label\b[^>]*>[\s\S]*?<\/label>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Form alanına erişilebilir açıklayıcı etiket eklemelisiniz." };
                }
            } else if (ruleLower === '<input') {
                if (!/<input\b[^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Form içine bir kullanıcı veri giriş alanı etiketi eklemelisiniz." };
                }
            } else if (ruleLower === 'type=') {
                if (!/<input\b[^>]*\btype\s*=\s*['"][^'"]+['"][^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Veri giriş alanının türünü belirleyen tip özniteliği eksik." };
                }
            } else if (ruleLower === '<select') {
                if (!/<select\b[^>]*>[\s\S]*?<\/select>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Açılır seçim listesi kapsayıcı etiketi eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<option') {
                if (!/<option\b[^>]*>[\s\S]*?<\/option>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Açılır liste içine en az bir seçenek öğesi eklemelisiniz." };
                }
            } else if (ruleLower === '<textarea') {
                if (!/<textarea\b[^>]*>[\s\S]*?<\/textarea>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Çok satırlı metin girişi alanı eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<button') {
                if (!/<button\b[^>]*>[\s\S]*?<\/button>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Form veya etkileşim için gönderim butonu etiketi eksik." };
                }
            } else if (ruleLower === '<fieldset') {
                if (!/<fieldset\b[^>]*>[\s\S]*?<\/fieldset>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "İlgili form alanlarını mantıksal grup içinde çerçeveleyen etiket eksik." };
                }
            } else if (ruleLower === '<legend') {
                if (!/<legend\b[^>]*>[\s\S]*?<\/legend>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Form grup çerçevesi için başlık etiketi eksik." };
                }
            } else if (ruleLower === 'required') {
                if (!/<(?:input|textarea|select)\b[^>]*\brequired\b[^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Form alanının boş gönderilmesini engelleyen zorunluluk özniteliği eksik." };
                }
            } else if (ruleLower === '<video') {
                if (!/<video\b[^>]*>[\s\S]*?<\/video>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Sayfaya video oynatıcı ekleyen medya etiketi eksik veya kapatılmamış." };
                }
            } else if (ruleLower === '<audio') {
                if (!/<audio\b[^>]*>[\s\S]*?<\/audio>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Sayfaya ses oynatıcı ekleyen medya etiketi eksik veya kapatılmamış." };
                }
            } else if (ruleLower === 'controls') {
                if (!/<(?:video|audio)\b[^>]*\bcontrols\b[^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Medya oynatıcıda oynat/duraklat ve ses düğmelerini gösteren öznitelik eksik." };
                }
            } else if (ruleLower === '<iframe') {
                if (!/<iframe\b[^>]*\bsrc\s*=\s*['"][^'"]+['"][^>]*>[\s\S]*?<\/iframe>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Dış içerik veya harita gömmek için kullanılan çerçeve etiketi ya da kaynak adresi eksik." };
                }
            } else if (ruleLower === '<details') {
                if (!/<details\b[^>]*>[\s\S]*?<\/details>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Açılır-kapanır etkileşimli akordiyon kapsayıcı etiketi eksik." };
                }
            } else if (ruleLower === '<summary') {
                if (!/<summary\b[^>]*>[\s\S]*?<\/summary>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Açılır-kapanır bölümün tıklanabilir başlık etiketi eksik." };
                }
            } else if (ruleLower === 'og:title') {
                if (!/<meta\b[^>]*\bproperty\s*=\s*['"]og:title['"][^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Sosyal medya paylaşım kartında görünecek başlık meta tanımı eksik." };
                }
            } else if (ruleLower === 'aria-label') {
                if (!/\baria-label\s*=\s*['"][^'"]+['"]/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Ekran okuyucular için erişilebilirlik etiketi özniteliği eksik." };
                }
            } else if (ruleLower === '<link') {
                if (!/<link\b[^>]*\bhref\s*=\s*['"][^'"]+['"][^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Harici stil dosyasını belgeye bağlayan bağlantı etiketi veya dosya yolu eksik." };
                }
            } else if (ruleLower === '<script') {
                if (!/<script\b[^>]*>[\s\S]*?<\/script>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "JavaScript dosyasını veya betiğini belgeye bağlayan etiket eksik veya kapatılmamış." };
                }
            } else if (ruleLower === 'color:') {
                if (!/(?:^|[;{\s"'`])color\s*:\s*[^;}\s"']+/i.test(cssCheckText)) {
                    return { valid: false, error: lesson.errorMsg || "Metin rengini belirleyen stil kuralı eksik görünüyor. Teori kartını inceleyin." };
                }
            } else if (ruleLower === 'font-size') {
                if (!/font-size\s*:\s*[^;}\s"']+/i.test(cssCheckText)) {
                    return { valid: false, error: lesson.errorMsg || "Yazı boyutunu belirleyen stil kuralı eksik görünüyor." };
                }
            } else if (ruleLower === 'padding') {
                if (!/padding(?:-[a-z]+)?\s*:\s*[^;}"']+/i.test(cssCheckText)) {
                    return { valid: false, error: lesson.errorMsg || "Elemanın iç boşluğunu ayarlayan stil kuralı eksik." };
                }
            } else if (ruleLower === 'border-radius') {
                if (!/border-radius\s*:\s*[^;}"']+/i.test(cssCheckText)) {
                    return { valid: false, error: lesson.errorMsg || "Köşeleri yuvarlatan stil kuralı eksik görünüyor." };
                }
            } else if (ruleLower === 'display: flex') {
                if (!/display\s*:\s*flex\b/i.test(cssCheckText)) {
                    return { valid: false, error: lesson.errorMsg || "Esnek kutu düzenini etkinleştiren stil kuralı eksik." };
                }
            } else if (ruleLower === 'display: grid') {
                if (!/display\s*:\s*grid\b/i.test(cssCheckText)) {
                    return { valid: false, error: lesson.errorMsg || "İki boyutlu ızgara düzenini etkinleştiren stil kuralı eksik." };
                }
            } else if (ruleLower === 'position:') {
                if (!/position\s*:\s*(relative|absolute|fixed|sticky)\b/i.test(cssCheckText)) {
                    return { valid: false, error: lesson.errorMsg || "Elemanın konumlandırma türünü belirten stil kuralı eksik." };
                }
            } else if (ruleLower === ':hover') {
                if (!/:hover\b[\s\S]*?\{/i.test(cssCheckText)) {
                    return { valid: false, error: lesson.errorMsg || "Fare üzerine gelme durumunu yakalayan sözde sınıf kuralı eksik." };
                }
            } else if (ruleLower === '@media') {
                if (!/@media\b[\s\S]*?\{[\s\S]*?\}/i.test(cssCheckText)) {
                    return { valid: false, error: lesson.errorMsg || "Ekran boyutuna göre duyarlı stil uygulayan medya sorgusu bloğu eksik." };
                }
            } else if (ruleLower === 'box-shadow') {
                if (!/box-shadow\s*:\s*[^;}"']+/i.test(cssCheckText)) {
                    return { valid: false, error: lesson.errorMsg || "Karta gölge derinliği veren stil kuralı eksik." };
                }
            } else if (ruleLower === 'const') {
                if (!/\bconst\s+[a-zA-Z_$][\w$]*\s*=/i.test(scriptContent)) {
                    return { valid: false, error: lesson.errorMsg || "Değeri değiştirilemeyen sabit değişken tanımlama yapısı eksik." };
                }
            } else if (ruleLower === 'console.log') {
                if (!/\bconsole\.log\s*\([^)]+\)/.test(scriptContent)) {
                    return { valid: false, error: lesson.errorMsg || "Tarayıcı konsoluna değer yazdıran çıktı komutu eksik." };
                }
            } else if (ruleLower === 'function') {
                if (!/\bfunction\s+[a-zA-Z_$][\w$]*\s*\([^)]*\)\s*\{/.test(scriptContent) && !/=>\s*(\{|\S)/.test(scriptContent)) {
                    return { valid: false, error: lesson.errorMsg || "Tekrar kullanılabilir bir fonksiyon tanımı eksik görünüyor." };
                }
            } else if (ruleLower === 'if') {
                if (!/\bif\s*\([^)]+\)\s*\{/.test(scriptContent)) {
                    return { valid: false, error: lesson.errorMsg || "Koşullu karar yapısı eksik görünüyor." };
                }
            } else if (ruleLower === '[') {
                if (!/\[\s*[^\]]+\s*\]/.test(scriptContent)) {
                    return { valid: false, error: lesson.errorMsg || "Köşeli parantezlerle oluşturulan bir dizi (liste) yapısı eksik." };
                }
            } else if (ruleLower === 'for') {
                if (!/\b(?:for|while)\s*\([^)]+\)\s*\{/.test(scriptContent)) {
                    return { valid: false, error: lesson.errorMsg || "İşlemi tekrar eden bir döngü bloğu eksik görünüyor." };
                }
            } else if (ruleLower === 'document.getelementbyid') {
                if (!/\bdocument\.getElementById\s*\([^)]+\)/.test(scriptContent)) {
                    return { valid: false, error: lesson.errorMsg || "Sayfadaki elemanı ID değeriyle seçen DOM komutu eksik." };
                }
            } else if (ruleLower === 'addeventlistener') {
                if (!/\.addEventListener\s*\([^)]+\)/.test(scriptContent)) {
                    return { valid: false, error: lesson.errorMsg || "Kullanıcı etkileşimini (olay) dinleyen yöntem eksik." };
                }
            } else if (ruleLower === 'createelement') {
                if (!/\bdocument\.createElement\s*\([^)]+\)/.test(scriptContent)) {
                    return { valid: false, error: lesson.errorMsg || "Sayfaya dinamik yeni eleman düğümü üreten DOM komutu eksik." };
                }
            } else if (ruleLower === '{' || ruleLower === '}') {
                if (!/(?:=|return|\()\s*\{[\s\S]*?[a-zA-Z_$'"]\w*['"]?\s*:[\s\S]*?\}/.test(scriptContent)) {
                    return { valid: false, error: lesson.errorMsg || "Anahtar-değer çiftlerinden oluşan bir nesne yapısı eksik." };
                }
            } else {
                if (!normClean.includes(normalizeSpaces(rule))) {
                    return { valid: false, error: lesson.errorMsg || "Kodunuzda görevdeki beklenen yapı eksik. Teori kartını kontrol ederek tekrar deneyin." };
                }
            }
        }
    }
    // 2. Python Kontrolleri (tam yapısal denetim, sıfır cevap sızdırma)
    else if (langKey === 'python') {
        for (let rule of mustInclude) {
            const rLow = rule.toLowerCase();
            if (rLow === '#') {
                const hasUserComment = code.split('\n').some(l => {
                    const t = l.trim();
                    return l.includes('#') && !t.startsWith('# GÖREV:');
                });
                if (!hasUserComment) {
                    return { valid: false, error: lesson.errorMsg || "Kodunuzda kendi açıklayıcı yorum satırınız eksik görünüyor. Teori kartındaki sözdizimini inceleyin." };
                }
            } else if (rLow === 'print') {
                if (!/print\s*\([^)]+\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Ekrana geçerli bir çıktı üreten yazdırma çağrısı eksik görünüyor." };
                }
            } else if (rLow.includes("f'") || rLow.includes('f"')) {
                if (!/f["'][\s\S]*?\{[^}]+\}[\s\S]*?["']/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Biçimlendirilmiş metin içinde süslü parantezli değişken yerleştirme yapısı eksik görünüyor." };
                }
            } else if (rLow === 'for') {
                const isListCompLesson = mustInclude.includes('[');
                const hasForLoop = /for\s+[a-zA-Z_]\w*(?:\s*,\s*[a-zA-Z_]\w*)*\s+in\s+.+:/.test(cleanTrimmed);
                const hasListComp = isListCompLesson && /\[[^\]]*\bfor\s+[a-zA-Z_]\w*\s+in\s+[^\]]+\]/.test(cleanTrimmed);
                if (!hasForLoop && !hasListComp) {
                    return { valid: false, error: lesson.errorMsg || (isListCompLesson
                        ? "Tek satırda filtrelenmiş veya dönüştürülmüş yeni liste üreten kapsamlı yapı eksik."
                        : "Elemanları sırayla gezen geçerli bir yineleme döngüsü yapısı eksik görünüyor.") };
                }
            } else if (rLow === 'def') {
                if (!/def\s+[a-zA-Z_]\w*\s*\([^)]*\)\s*:/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Tekrar kullanılabilir bir fonksiyon bloğu tanımlaması eksik görünüyor." };
                }
            } else if (rLow === 'with open') {
                if (!/with\s+open\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Dosyayı güvenli açıp otomatik kapatan bağlam bloğu yapısı eksik." };
                }
            } else if (rLow === 'def ses') {
                if (!/def\s+ses\w*\s*\(/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Sınıfların ortak davranışını temsil eden metot tanımı eksik görünüyor." };
                }
            } else {
                if (!cleanLower.replace(/\s+/g, ' ').includes(rLow.replace(/\s+/g, ' '))) {
                    return { valid: false, error: lesson.errorMsg || "Kodunuzda görevde istenen Python yapısı eksik görünüyor. Teori kartını inceleyip tekrar deneyin." };
                }
            }
        }
    }
    // 3. CSS Kontrolleri (tam yapısal denetim, sıfır cevap sızdırma)
    else if (langKey === 'css') {
        const cssStyleBlocks = [];
        cleanTrimmed.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_, innerCss) => {
            cssStyleBlocks.push(innerCss);
            return '';
        });
        const cssBody = (cssStyleBlocks.length ? cssStyleBlocks.join('\n') : cleanTrimmed)
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .trim();
        const normCss = normalizeSpaces(cssBody);

        for (let rule of mustInclude) {
            const rLow = rule.toLowerCase();
            if (rLow === 'color:') {
                if (!/(?:^|[;{\s])color\s*:\s*[^;}\s]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Metin rengini belirleyen stil kuralı eksik görünüyor." };
                }
            } else if (rLow === 'background-color') {
                if (!/(?:background-color|background)\s*:\s*[^;}\s]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Arka plan rengini belirleyen stil kuralı eksik görünüyor." };
                }
            } else if (rLow === 'rgba(') {
                if (!/\brgba\s*\([^)]+\)/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Alfa saydamlık kanalı içeren renk fonksiyonu kuralı eksik." };
                }
            } else if (rLow === 'opacity') {
                if (!/\bopacity\s*:\s*[^;}\s]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Elemanın genel şeffaflık derecesini ayarlayan kural eksik." };
                }
            } else if (rLow === '.vurgu' || rLow === '.class') {
                if (!/(?:^|[\s,}])\.[a-zA-Z_-][\w-]*\s*\{[\s\S]*?\}/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Nokta ile başlayan bir sınıf seçici bloğu tanımlanmamış." };
                }
            } else if (rLow === '#id') {
                if (!/(?:^|[\s,}])#[a-zA-Z_-][\w-]*\s*\{[\s\S]*?\}/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Kare işaretiyle başlayan tekil kimlik seçici bloğu tanımlanmamış." };
                }
            } else if (rLow === 'font-size') {
                if (!/\bfont-size\s*:\s*[^;}\s]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Yazı boyutunu ayarlayan tipografi kuralı eksik." };
                }
            } else if (rLow === 'font-weight') {
                if (!/\bfont-weight\s*:\s*[^;}\s]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Yazının kalınlık ağırlığını belirleyen kural eksik." };
                }
            } else if (rLow === 'text-align') {
                if (!/\btext-align\s*:\s*[^;}\s]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Metni yatayda hizalayan stil kuralı eksik." };
                }
            } else if (rLow === 'line-height') {
                if (!/\bline-height\s*:\s*[^;}\s]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Satırlar arası dikey yüksekliği ayarlayan kural eksik." };
                }
            } else if (rLow === 'rem') {
                if (!/\d+(?:\.\d+)?\s*rem\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Kök yazı tipine orantılı ölçeklenen göreceli ölçü birimi kullanılmamış." };
                }
            } else if (rLow === 'linear-gradient') {
                if (!/\blinear-gradient\s*\([^)]+\)/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Doğrusal renk geçişi oluşturan gradyan fonksiyonu eksik." };
                }
            } else if (rLow === 'radial-gradient') {
                if (!/\bradial-gradient\s*\([^)]+\)/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Merkezden dışa yayılan dairesel renk geçişi kuralı eksik." };
                }
            } else if (rLow === 'text-shadow') {
                if (!/\btext-shadow\s*:\s*[^;}\s]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Metne gölge veya parlama efekti veren kural eksik." };
                }
            } else if (rLow === 'background-clip') {
                if (!/\b(?:background-clip|-webkit-background-clip)\s*:\s*text\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Arka plan gradyanını yazı harflerinin içine kırpan kural eksik." };
                }
            } else if (rLow === 'object-fit') {
                if (!/\bobject-fit\s*:\s*(cover|contain|fill|scale-down|none)\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Görselin çerçeve içinde en-boy oranını koruyarak yerleşmesini sağlayan kural eksik." };
                }
            } else if (rLow === 'padding') {
                if (!/\bpadding(?:-[a-z]+)?\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Eleman içi boşluğu tanımlayan kutu modeli kuralı eksik." };
                }
            } else if (rLow === 'margin') {
                if (!/\bmargin(?:-[a-z]+)?\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Eleman dışı boşluğu veya ortalama payını tanımlayan kural eksik." };
                }
            } else if (rLow === 'box-sizing') {
                if (!/\bbox-sizing\s*:\s*border-box\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Genişlik hesabına iç boşluk ve kenarlığı dahil eden kutu ölçüm kuralı eksik." };
                }
            } else if (rLow === 'border-radius') {
                if (!/\bborder-radius\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Kutu köşelerini yuvarlatan kural eksik." };
                }
            } else if (rLow === 'border') {
                if (!/\bborder(?:-(?:top|right|bottom|left))?\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Kutuya çerçeve çizgisi ekleyen kural eksik." };
                }
            } else if (rLow === 'display: flex') {
                if (!/\bdisplay\s*:\s*flex\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Kapsayıcıyı esnek kutu düzenine geçiren yerleşim kuralı eksik." };
                }
            } else if (rLow === 'flex-direction') {
                if (!/\bflex-direction\s*:\s*(row|column|row-reverse|column-reverse)\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Esnek düzenin satır veya sütun akış yönünü belirleyen kural eksik." };
                }
            } else if (rLow === 'justify-content') {
                if (!/\bjustify-content\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Ana eksen üzerinde yatay/yön hizalaması yapan kural eksik." };
                }
            } else if (rLow === 'align-items') {
                if (!/\balign-items\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Çapraz eksende hizalama yapan stil kuralı eksik." };
                }
            } else if (rLow === 'flex-wrap') {
                if (!/\bflex-wrap\s*:\s*(wrap|wrap-reverse|nowrap)\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Sığmayan elemanların alt satıra akmasını yöneten kural eksik." };
                }
            } else if (rLow === 'display: grid') {
                if (!/\bdisplay\s*:\s*grid\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "İki boyutlu ızgara yerleşimini başlatan kural eksik." };
                }
            } else if (rLow === 'grid-template-columns') {
                if (!/\bgrid-template-columns\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Izgaradaki sütun sayısını ve genişlik dağılımını belirleyen kural eksik." };
                }
            } else if (rLow === 'grid-column' || rLow === 'grid-row') {
                if (!/\bgrid-(?:column|row)\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Izgara öğesinin kaç sütun veya satır kaplayacağını belirten kural eksik." };
                }
            } else if (rLow === 'minmax') {
                if (!/\bminmax\s*\([^)]+\)/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Esnek minimum ve maksimum sütun aralığı tanımlayan fonksiyon eksik." };
                }
            } else if (rLow === 'gap' || rLow === 'gap:') {
                if (!/\b(?:gap|row-gap|column-gap)\s*:\s*[^;}\s]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Satır veya sütun elemanları arasına eşit mesafe bırakan kural eksik." };
                }
            } else if (rLow === 'display:') {
                if (!/\bdisplay\s*:\s*(?:block|inline|inline-block|flex|grid|none)\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Elemanın kutu görüntüleme davranışını belirleyen kural eksik." };
                }
            } else if (rLow === 'position: absolute') {
                if (!/\bposition\s*:\s*absolute\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Elemanı konumlu kapsayıcısına göre mutlak yerleştiren kural eksik." };
                }
            } else if (rLow === 'position: sticky') {
                if (!/\bposition\s*:\s*sticky\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Sayfa kaydırıldığında elemanı üst sınırda tutan yapışkan konum kuralı eksik." };
                }
            } else if (rLow === 'position:') {
                if (!/\bposition\s*:\s*(?:relative|absolute|fixed|sticky)\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Elemanın sayfa akışı içindeki konumlandırma türünü belirten kural eksik." };
                }
            } else if (rLow === 'z-index') {
                if (!/\bz-index\s*:\s*-?\d+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Örtüşen katmanların üst üste binme önceliğini belirleyen kural eksik." };
                }
            } else if (rLow === 'overflow: hidden' || rLow === 'overflow') {
                if (!/\boverflow(?:-[xy])?\s*:\s*(?:hidden|auto|scroll|clip)\b/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Kutudan taşan içeriğin kırpılmasını veya kaydırılmasını yöneten kural eksik." };
                }
            } else if (rLow === ':hover') {
                if (!/:hover\b[\s\S]*?\{/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Fare üzerine gelme etkileşimini yakalayan sözde sınıf seçicisi eksik." };
                }
            } else if (rLow === ':focus') {
                if (!/:focus(?:-visible|-within)?\b[\s\S]*?\{/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Form alanı veya eleman odaklandığında devreye giren seçici kuralı eksik." };
                }
            } else if (rLow === '::before' || rLow === '::after') {
                if (!/::(?:before|after)\b[\s\S]*?\{[\s\S]*?content\s*:/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Ek içerik üreten sözde eleman seçicisi ve içerik kuralı eksik." };
                }
            } else if (rLow === ':nth-child') {
                if (!/:nth-child\s*\([^)]+\)[\s\S]*?\{/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Elemanları sırasına göre seçen yapısal sözde sınıf kuralı eksik." };
                }
            } else if (rLow === 'box-shadow') {
                if (!/\bbox-shadow\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Kutuya gölge veya parlama efekti uygulayan kural eksik." };
                }
            } else if (rLow === 'backdrop-filter') {
                if (!/(?:-webkit-)?backdrop-filter\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Arka planı bulanıklaştıran cam efekti kuralı eksik." };
                }
            } else if (rLow === 'filter:') {
                if (!/(?:^|[;{\s])filter\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Görsele veya elemana görsel efekt uygulayan filtre kuralı eksik." };
                }
            } else if (rLow === 'transition') {
                if (!/\btransition(?:-[a-z]+)?\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Değişimleri yumuşak zamana yayan geçiş kuralı eksik." };
                }
            } else if (rLow === 'transform:') {
                if (!/\btransform\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Elemanı döndüren, ölçekleyen veya kaydıran dönüşüm kuralı eksik." };
                }
            } else if (rLow === '@keyframes') {
                if (!/@keyframes\s+[a-zA-Z_-][\w-]*\s*\{[\s\S]*?\}/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Adım adım animasyon karelerini tanımlayan kural bloğu eksik." };
                }
            } else if (rLow === 'animation:') {
                if (!/\banimation(?:-[a-z]+)?\s*:\s*[^;}]+/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Tanımlanan animasyonu elemana bağlayan özellik eksik." };
                }
            } else if (rLow === '--' || rLow === '--ana-renk') {
                if (!/--[a-zA-Z0-9_-]+\s*:/.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Kök seçici içinde yeniden kullanılabilir özel CSS değişkeni tanımlanmamış." };
                }
            } else if (rLow === 'var(') {
                if (!/\bvar\s*\(\s*--[a-zA-Z0-9_-]+\s*(?:,[^)]+)?\)/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Tanımlanan CSS değişkenini okuyan değer fonksiyonu eksik." };
                }
            } else if (rLow === '@media') {
                if (!/@media\b[\s\S]*?\{[\s\S]*?\}/i.test(cssBody)) {
                    return { valid: false, error: lesson.errorMsg || "Ekran genişliğine göre stili uyarlayan duyarlı medya sorgusu eksik." };
                }
            } else {
                if (!normCss.includes(normalizeSpaces(rule))) {
                    return { valid: false, error: lesson.errorMsg || "Stil kodunuzda görevde istenen tasarım kuralı eksik görünüyor. Teori kartını inceleyip tekrar deneyin." };
                }
            }
        }
    }
    // 4. JavaScript Kontrolleri (yapısal regex denetimi, sıfır cevap sızdırma)
    else if (langKey === 'javascript') {
        for (let rule of mustInclude) {
            const rLow = rule.toLowerCase();
            if (rLow === 'console.log') {
                if (!/\bconsole\.log\s*\([^)]*\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Konsola çıktı basan yazdırma komutu eksik görünüyor." };
                }
            } else if (rLow === 'const') {
                if (!/\bconst\s+(?:[a-zA-Z_$][\w$]*|\{[^}]+\}|\[[^\]]+\])\s*=/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Değiştirilemeyen sabit değişken tanımlama yapısı eksik." };
                }
            } else if (rLow === 'let') {
                if (!/\blet\s+(?:[a-zA-Z_$][\w$]*|\{[^}]+\}|\[[^\]]+\])\s*(?:=|;|\n|$)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Değeri güncellenebilen değişken tanımlama yapısı eksik." };
                }
            } else if (rLow === 'template' || rLow === '`') {
                if (!/`[\s\S]*?\$\{[^}]+\}[\s\S]*?`/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Metin içine değişken yerleştiren şablon dizisi sözdizimi eksik." };
                }
            } else if (rLow === 'typeof') {
                if (!/\btypeof\b/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Bir değerin veri türünü sorgulayan operatör eksik." };
                }
            } else if (rLow === 'if') {
                if (!/\bif\s*\([^)]+\)\s*(?:\{|[^\s;])/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Mantıksal koşul kontrolü yapan karar bloğu eksik." };
                }
            } else if (rLow === 'else') {
                if (!/\belse\b/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Koşul sağlanmadığında devreye girecek alternatif dal eksik." };
                }
            } else if (rLow === 'switch') {
                if (!/\bswitch\s*\([^)]+\)\s*\{[\s\S]*?\bcase\b/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Çoklu eşleşmeleri kontrol eden seçim dallanma yapısı eksik." };
                }
            } else if (rLow === '?') {
                if (!/[^?]\?[^?:]+:/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Tek satırda koşul sonucu seçen üçlü karar operatörü eksik." };
                }
            } else if (rLow === 'function') {
                if (!/\bfunction\s+[a-zA-Z_$][\w$]*\s*\([^)]*\)\s*\{/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Adlandırılmış fonksiyon tanımlama bloğu eksik." };
                }
            } else if (rLow === 'return') {
                if (!/\breturn\b/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Fonksiyonun dışarıya sonuç döndürmesini sağlayan komut eksik." };
                }
            } else if (rLow === '=>') {
                if (!/(?:\([^)]*\)|[a-zA-Z_$][\w$]*)\s*=>/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Modern ok fonksiyonu sözdizimi eksik görünüyor." };
                }
            } else if (rLow === '[' || rLow === ']') {
                if (!/\[\s*[^\]]+\s*\]/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Öğeleri sırayla tutan dizi tanımlaması veya indeks erişimi eksik." };
                }
            } else if (rLow === 'push') {
                if (!/\.push\s*\([^)]+\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Dizinin sonuna yeni eleman ekleyen metot çağrısı eksik." };
                }
            } else if (rLow === 'for') {
                if (!/\bfor\s*\([^)]+\)\s*\{/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Tekrarlı işlem yürüten döngü yapısı eksik." };
                }
            } else if (rLow === 'while') {
                if (!/\bwhile\s*\([^)]+\)\s*\{/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Koşul sağlandığı sürece çalışan döngü bloğu eksik." };
                }
            } else if (rLow === 'foreach' || rLow === 'map' || rLow === 'filter' || rLow === 'find' || rLow === 'reduce') {
                const re = new RegExp(`\\.${rule}\\s*\\(`, 'i');
                if (!re.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "İstenen dizi dönüştürme veya arama metodu çağrısı eksik." };
                }
            } else if (rLow === '{' || rLow === 'object') {
                if (!/(?:=|return|\()\s*\{[\s\S]*?[a-zA-Z_$'"]\w*['"]?\s*:[\s\S]*?\}/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Anahtar ve değer çiftlerinden oluşan nesne yapısı eksik." };
                }
            } else if (rLow === '...') {
                if (!/\.\.\.[a-zA-Z_$][\w$]*/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Dizi veya nesneyi kopyalayıp yayan yayma operatörü eksik." };
                }
            } else if (rLow === 'destructure') {
                if (!/\b(?:const|let|var)\s*(?:\{[^}]+\}|\[[^\]]+\])\s*=/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Nesne veya dizi özelliklerini doğrudan değişkenlere açan parçalama ataması eksik." };
                }
            } else if (rLow === 'json') {
                if (!/\bJSON\.(?:stringify|parse)\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Veriyi JSON metnine veya tekrar nesneye çeviren dönüştürme komutu eksik." };
                }
            } else if (rLow === 'getelementbyid') {
                if (!/\bdocument\.getElementById\s*\([^)]+\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Sayfadaki elemanı benzersiz kimliğiyle seçen DOM komutu eksik." };
                }
            } else if (rLow === 'queryselector') {
                if (!/\bdocument\.querySelector(?:All)?\s*\([^)]+\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "CSS seçicisi kullanarak DOM elemanı yakalayan metot eksik." };
                }
            } else if (rLow === 'addeventlistener') {
                if (!/\.addEventListener\s*\([^)]+\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Kullanıcı etkileşimini yakalayan olay dinleyicisi eksik." };
                }
            } else if (rLow === 'createelement') {
                if (!/\bdocument\.createElement\s*\([^)]+\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Dinamik olarak yeni DOM düğümü oluşturan metot eksik." };
                }
            } else if (rLow === 'appendchild') {
                if (!/\.appendChild\s*\([^)]+\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Oluşturulan öğeyi kapsayıcı DOM elementinin içine ekleyen metot eksik." };
                }
            } else if (rLow === 'localstorage') {
                if (!/\blocalStorage\.(?:setItem|getItem|removeItem|clear)\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Tarayıcı yerel depolama alanına veri yazan veya okuyan komut eksik." };
                }
            } else if (rLow === 'settimeout') {
                if (!/\bset(?:Timeout|Interval)\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Gecikmeli veya zamanlanmış işlem başlatan tarayıcı zamanlayıcısı eksik." };
                }
            } else if (rLow === 'try' || rLow === 'catch') {
                if (!/\btry\s*\{[\s\S]*?\}\s*catch\s*(?:\([^)]+\))?\s*\{/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Çalışma zamanı hatalarını yakalayıp güvenli yöneten hata bloğu eksik." };
                }
            } else if (rLow === 'promise') {
                if (!/\bnew\s+Promise\s*\(/.test(cleanTrimmed) && !/\.then\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Asenkron işlem sözü oluşturan veya zincirleyen yapı eksik." };
                }
            } else if (rLow === 'async') {
                if (!/\basync\s+(?:function\b|\([^)]*\)\s*=>|[a-zA-Z_$][\w$]*\s*=>)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Asenkron çalışma bildiren fonksiyon tanımlaması eksik." };
                }
            } else if (rLow === 'await') {
                if (!/\bawait\s+\S/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Asenkron işlemin tamamlanmasını bekleyen ifade eksik." };
                }
            } else if (rLow === 'fetch') {
                if (!/\bfetch\s*\([^)]+\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Sunucudan veya API'den veri çeken ağ isteği çağrısı eksik." };
                }
            } else if (rLow === 'class') {
                if (!/\bclass\s+[A-Z_$][\w$]*\s*(?:extends\s+[a-zA-Z_$][\w$]*\s*)?\{/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Nesne şablonu oluşturan sınıf tanımı eksik." };
                }
            } else if (rLow === '?.') {
                if (!/\?\./.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Null veya undefined nesnede çökmeden alt özelliğe erişen güvenli zincirleme operatörü eksik." };
                }
            } else if (rLow === '??') {
                if (!/\?\?/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Null veya undefined durumda yedek değer atayan operatör eksik." };
                }
            } else if (rLow === 'new set') {
                if (!/\bnew\s+Set\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Tekrarsız öğeler saklayan modern küme koleksiyonu eksik." };
                }
            } else if (rLow === 'new map') {
                if (!/\bnew\s+Map\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Anahtar-değer eşleşmeli modern harita koleksiyonu eksik." };
                }
            } else if (rLow === 'sort') {
                if (!/\.sort\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Dizi elemanlarını karşılaştırma kuralıyla sıralayan metot çağrısı eksik." };
                }
            } else if (rLow === 'some') {
                if (!/\.some\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "En az bir öğenin şartı sağlayıp sağlamadığını test eden metot eksik." };
                }
            } else if (rLow === 'every') {
                if (!/\.every\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Tüm öğelerin şartı sağlayıp sağlamadığını test eden metot eksik." };
                }
            } else if (rLow === 'closest') {
                if (!/\.closest\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Tıklanan hedeften üst bileşeni bulan olay yetkilendirme metodu eksik." };
                }
            } else if (rLow === 'promise.all') {
                if (!/\bPromise\.all\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Birden fazla asenkron işlemi paralel bekleyen birleştirici çağrı eksik." };
                }
            } else {
                if (!normClean.includes(normalizeSpaces(rule))) {
                    return { valid: false, error: lesson.errorMsg || "Kodunuzda görevde istenen JavaScript yapısı eksik görünüyor. Teori kartını inceleyip tekrar deneyin." };
                }
            }
        }
    }
    // 5. C# Kontrolleri (tam yapısal denetim, sıfır cevap sızdırma)
    else if (langKey === 'csharp') {
        for (let rule of mustInclude) {
            const rLow = rule.toLowerCase();
            if (rLow === 'console.writeline') {
                if (!/\bConsole\.WriteLine\s*\([^)]*\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Konsola çıktı yazdıran satır sonu yazdırma çağrısı eksik görünüyor." };
                }
            } else if (rLow === 'convert') {
                if (!/\b(?:Convert\.|[a-zA-Z_]\w*\.Parse\s*\(|[a-zA-Z_]\w*\.TryParse\s*\()/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Güvenli tip dönüşümü yapan dönüştürme veya ayrıştırma çağrısı eksik." };
                }
            } else if (rLow === '$"') {
                if (!/\$"[\s\S]*?\{[^}]+\}[\s\S]*?"/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Metin içine süslü parantezle değer yerleştiren interpolasyon sözdizimi eksik." };
                }
            } else if (rLow === 'if') {
                if (!/\bif\s*\([^)]+\)\s*(?:\{|[^\s;])/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Mantıksal koşul kontrolü yapan karar bloğu eksik." };
                }
            } else if (rLow === 'switch') {
                if (!/\bswitch\s*(?:\([^)]+\))?\s*\{/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Çoklu eşleşme dallanması veya desen eşleştirme yapısı eksik." };
                }
            } else if (rLow === 'for') {
                if (!/\bfor\s*\([^)]+\)\s*(?:\{|[^\s;])/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Sayaçlı tekrar yürüten döngü yapısı eksik görünüyor." };
                }
            } else if (rLow === 'while') {
                if (!/\bwhile\s*\([^)]+\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Koşul sağlandığı sürece çalışan döngü bloğu eksik." };
                }
            } else if (rLow === 'foreach') {
                if (!/\bforeach\s*\([^)]+\bin\s+[^)]+\)/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Koleksiyon öğelerini sırayla gezen yineleme döngüsü eksik." };
                }
            } else if (rLow === 'list<') {
                if (!/\bList\s*<[^>]+>/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Dinamik boyutlu genel koleksiyon tanımlaması eksik." };
                }
            } else if (rLow === 'dictionary<') {
                if (!/\bDictionary\s*<[^>]+>/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Anahtar-değer eşleşmeli sözlük koleksiyonu eksik." };
                }
            } else if (rLow === 'hashset<') {
                if (!/\bHashSet\s*<[^>]+>/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Benzersiz öğeler saklayan küme koleksiyonu eksik." };
                }
            } else if (rLow === 'class') {
                if (!/\bclass\s+[A-Z_]\w*/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Nesne yönelimli şablonu tanımlayan sınıf bloğu eksik." };
                }
            } else if (rLow === 'record') {
                if (!/\brecord\s+[A-Z_]\w*/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Değer eşitliğine dayalı değişmez kayıt modeli eksik." };
                }
            } else if (rLow === 'interface') {
                if (!/\binterface\s+[A-Za-z_]\w*/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Sınıfların uygulaması gereken sözleşme arayüzü tanımı eksik." };
                }
            } else if (rLow === 'try' || rLow === 'catch') {
                if (!/\btry\s*\{[\s\S]*?\}\s*catch/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Çalışma anı hatalarını yakalayıp yöneten koruma bloğu eksik." };
                }
            } else if (rLow === 'async') {
                if (!/\basync\b/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Asenkron çalışma bildiren metot belirteci eksik." };
                }
            } else if (rLow === 'await') {
                if (!/\bawait\s+\S/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Asenkron görevin tamamlanmasını bekleyen ifade eksik." };
                }
            } else if (rLow === 'where' || rLow === 'select' || rLow === 'orderby' || rLow === 'firstordefault' || rLow === 'any' || rLow === 'sum') {
                const re = new RegExp(`\\.${rule}\\s*\\(`, 'i');
                if (!re.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Koleksiyon üzerinde istenen LINQ sorgu metodu eksik görünüyor." };
                }
            } else if (rLow === 'func<') {
                if (!/\bFunc\s*<[^>]+>/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Geriye değer döndüren genel temsilci (delege) tanımı eksik." };
                }
            } else if (rLow === '=>') {
                if (!/=>/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Ok operatörü kullanan kısa anonim fonksiyon (lambda) ifadesi eksik." };
                }
            } else if (rLow === 'tryparse') {
                if (!/\b[a-zA-Z_]\w*\.TryParse\s*\(/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Metni çökmeye yol açmadan sayıya çeviren güvenli ayrıştırma çağrısı eksik." };
                }
            } else if (rLow === '??') {
                if (!/\?\?/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Boş (null) durumda yedek değer atayan birleştirme operatörü eksik." };
                }
            } else if (rLow === 'enum') {
                if (!/\benum\s+[A-Z_]\w*/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Sabit seçenek kümesi (enum) bildirimi eksik." };
                }
            } else if (rLow === 'readline') {
                if (!/\bConsole\.ReadLine\s*\(\s*\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Kullanıcıdan satır girdisi okuyan giriş çağrısı eksik." };
                }
            } else if (rLow === 'jsonserializer') {
                if (!/\bJsonSerializer\.(?:Serialize|Deserialize)\b/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Nesne ile metin arasında JSON dönüştürme çağrısı eksik." };
                }
            } else if (rLow === 'file.') {
                if (!/\bFile\.(?:WriteAllText|ReadAllText|Exists)\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Dosya sistemine kalıcı yazma veya okuma çağrısı eksik." };
                }
            } else if (rLow === 'namespace') {
                if (!/\bnamespace\s+[A-Za-z_][\w.]*/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Proje türlerini gruplayan ad alanı bildirimi eksik." };
                }
            } else {
                if (!normClean.includes(normalizeSpaces(rule))) {
                    return { valid: false, error: lesson.errorMsg || "Kodunuzda görevde istenen C# yapısı eksik görünüyor. Teori kartını inceleyip tekrar deneyin." };
                }
            }
        }
    }
    // 6. C++ Kontrolleri (tam yapısal denetim, sıfır cevap sızdırma)
    else if (langKey === 'cpp') {
        if (Number(lesson.id) === 11) {
            if (!/\b(?:int|void|double|float|bool|char|auto|std::string|string)\s+(?!main\b)[a-zA-Z_]\w*\s*\([^)]*\)/.test(cleanTrimmed)) {
                return { valid: false, error: lesson.errorMsg || "Ana giriş noktası dışında kendi fonksiyon tanımınızı oluşturmalısınız." };
            }
        }
        for (let rule of mustInclude) {
            const rLow = rule.toLowerCase();
            if (rLow === 'cout') {
                if (!/\b(?:std::)?cout\s*<</.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Konsola akış yönlendirmesiyle çıktı yazan ifade eksik." };
                }
            } else if (rLow === 'cin') {
                if (!/\b(?:std::)?cin\s*>>/.test(cleanTrimmed) && !/\b(?:std::)?getline\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Kullanıcıdan konsol girdisi okuyan ifade eksik." };
                }
            } else if (rLow === 'sizeof') {
                if (!/\bsizeof\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Veri türünün bellek boyutunu bayt cinsinden ölçen operatör eksik." };
                }
            } else if (rLow === 'static_cast') {
                if (!/\bstatic_cast\s*<[^>]+>\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Modern güvenli tür dönüştürme operatörü eksik." };
                }
            } else if (rLow === 'if') {
                if (!/\bif\s*\([^)]+\)\s*(?:\{|[^\s;])/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Mantıksal koşul kontrolü yapan karar bloğu eksik." };
                }
            } else if (rLow === 'switch') {
                if (!/\bswitch\s*\([^)]+\)\s*\{[\s\S]*?\bcase\b/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Çoklu sabit eşleşmesi yapan dallanma bloğu eksik." };
                }
            } else if (rLow === 'for') {
                if (!/\bfor\s*\([^)]+\)\s*(?:\{|[^\s;])/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Sayaçlı veya aralık temelli tekrar döngüsü eksik." };
                }
            } else if (rLow === 'while') {
                if (!/\bwhile\s*\([^)]+\)/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Koşul sağlandığı sürece çalışan döngü bloğu eksik." };
                }
            } else if (rLow === 'int arr[' || rLow === 'int[') {
                if (!/\bint\s+[a-zA-Z_]\w*\s*\[/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Sabit boyutlu tam sayı dizisi bildirimi eksik." };
                }
            } else if (rLow === 'vector<') {
                if (!/\bvector\s*<[^>]+>/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Dinamik boyutlu standart dizi kapsayıcısı eksik." };
                }
            } else if (rLow === 'map<') {
                if (!/\bmap\s*<[^>]+>/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Anahtar-değer eşleşmeli sıralı harita kapsayıcısı eksik." };
                }
            } else if (rLow === 'set<') {
                if (!/\bset\s*<[^>]+>/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Benzersiz öğeler tutan sıralı küme kapsayıcısı eksik." };
                }
            } else if (rLow === 'unique_ptr') {
                if (!/\b(?:unique_ptr|make_unique)\b/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Belleği otomatik serbest bırakan tekil akıllı işaretçi eksik." };
                }
            } else if (rLow === 'shared_ptr') {
                if (!/\b(?:shared_ptr|make_shared)\b/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Referans sayımlı paylaşımlı akıllı işaretçi eksik." };
                }
            } else if (rLow === 'template') {
                if (!/\btemplate\s*<[^>]+>/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Farklı veri türleriyle çalışan şablon bildirimi eksik." };
                }
            } else if (rLow === 'enum class') {
                if (!/\benum\s+class\s+[A-Za-z_]\w*/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Kapsam güvenli modern sabit kümesi bildirimi eksik." };
                }
            } else if (rLow === 'fstream') {
                if (!/\b(?:ofstream|ifstream)\b/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Kalıcı dosya yazma veya okuma akışı nesnesi eksik." };
                }
            } else if (rLow === 'try' || rLow === 'catch') {
                if (!/\btry\s*\{[\s\S]*?\}\s*catch/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Çalışma zamanı hatalarını yakalayan koruma bloğu eksik." };
                }
            } else if (rLow === 'class') {
                if (!/\b(?:class|struct)\s+[A-Z_]\w*/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Nesne yönelimli veri ve davranış şablonu eksik." };
                }
            } else if (rLow === 'namespace') {
                if (!/\bnamespace\s+[A-Za-z_]\w*/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "İsim çakışmasını önleyen ad alanı bloğu eksik." };
                }
            } else {
                if (!normClean.includes(normalizeSpaces(rule))) {
                    return { valid: false, error: lesson.errorMsg || "Kodunuzda görevde istenen C++ yapısı eksik görünüyor. Teori kartını inceleyip tekrar deneyin." };
                }
            }
        }
    }
    // 7. SQL Kontrolleri (string içi sahte anahtar kelime baypasına kapalı, sıfır-spoiler doğrulama)
    else if (langKey === 'sql') {
        const cleanNoStr = cleanTrimmed.replace(/'(?:''|[^'])*'/g, "''");
        for (let rule of mustInclude) {
            const rLow = rule.toLowerCase().trim();
            if (rLow === '--' || rLow === '/*') {
                if (!code.toLowerCase().includes(rLow)) {
                    return { valid: false, error: lesson.errorMsg || "Sorgunuzda beklenen SQL açıklama satırı bulunamadı." };
                }
            } else if (rLow === 'right join') {
                if (!/\b(?:RIGHT\s+(?:OUTER\s+)?JOIN|FULL\s+(?:OUTER\s+)?JOIN)\b/i.test(cleanNoStr)) {
                    return { valid: false, error: lesson.errorMsg || "Sağ tabloyu veya her iki tabloyu da koruyan birleştirme yapısı eksik." };
                }
            } else if (/^[a-z_\s]+$/.test(rLow)) {
                const kwRe = new RegExp('\\b' + rLow.replace(/\s+/g, '\\s+') + '\\b', 'i');
                if (!kwRe.test(cleanNoStr)) {
                    const hints = {
                        'select': "Veri okuma ve sütun projeksiyonu ifadesi eksik.",
                        'from': "Hedef tablo kaynağını belirten ifade eksik.",
                        'where': "Satırları koşula göre daraltan filtreleme adımı eksik.",
                        'order by': "Sonuç kümesini belirli bir düzene göre sıralayan ifade eksik.",
                        'limit': "Dönen satır sayısını sınırlandıran ifade eksik.",
                        'offset': "Başlangıçtan itibaren belirli sayıda satırı atlayan ifade eksik.",
                        'distinct': "Yinelenen değerleri tekilleştiren anahtar sözcük eksik.",
                        'between': "Alt ve üst sınır aralığı tarayan karşılaştırma eksik.",
                        'in': "Liste veya alt küme içi eşleşme denetimi eksik.",
                        'like': "Kalıp ve joker karakter tabanlı metin araması eksik.",
                        'ilike': "Büyük-küçük harf duyarsız kalıp araması eksik.",
                        'is null': "Tanımsız (boş) alanları saptayan özel denetim eksik.",
                        'is not null': "Dolu alanları saptayan özel denetim eksik.",
                        'coalesce': "Boş değeri yedek değerle değiştiren fonksiyon eksik.",
                        'case': "Sorgu içinde çok dallı koşullu etiketleme bloğu eksik.",
                        'count': "Satır veya öğe adedini sayan toplama fonksiyonu eksik.",
                        'sum': "Sayısal değerleri toplayan toplama fonksiyonu eksik.",
                        'avg': "Ortalama değer hesaplayan toplama fonksiyonu eksik.",
                        'group by': "Satırları ortak değerlere göre kümeleyen ifade eksik.",
                        'having': "Gruplanmış özet sonuçları süzen koşul eksik.",
                        'create table': "Yeni ilişki ve şema tanımlayan tablo oluşturma komutu eksik.",
                        'primary key': "Satırları benzersiz tanımlayan birincil kimlik kısıtı eksik.",
                        'not null': "Boş bırakılmayı engelleyen zorunlu alan kısıtı eksik.",
                        'unique': "Tekrarlanan değerleri engelleyen benzersizlik kısıtı eksik.",
                        'check': "Alan değerlerini kurala bağlayan doğrulama kısıtı eksik.",
                        'foreign key': "Tablolar arası ilişki bütünlüğü kuran dış anahtar tanımı eksik.",
                        'references': "Hedef üst tabloyu işaret eden referans bağlantısı eksik.",
                        'insert into': "Tabloya yeni kayıt satırı ekleme komutu eksik.",
                        'update': "Var olan kayıtları değiştirme komutu eksik.",
                        'delete from': "Tablodan kayıt silme komutu eksik.",
                        'alter table': "Mevcut tablo yapısını değiştiren komut eksik.",
                        'drop table': "Tabloyu şemadan kaldıran komut eksik.",
                        'returning': "Değişiklikten etkilenen satırları doğrudan döndüren ifade eksik.",
                        'join': "İlişkili tabloları yan yana bağlayan birleştirme eksik.",
                        'inner join': "Yalnızca eşleşen kayıtları birleştiren iç birleştirme eksik.",
                        'left join': "Sol tablodaki tüm kayıtları koruyan dış birleştirme eksik.",
                        'full outer join': "Her iki tablodaki tüm kayıtları koruyan tam dış birleştirme eksik.",
                        'cross join': "İki kümenin kartezyen çarpımını üreten birleştirme eksik.",
                        'exists': "Alt sorguda kayıt varlığını sınayan mantıksal ifade eksik.",
                        'union': "Aynı şemalı sorgu sonuçlarını dikey birleştiren işlem eksik.",
                        'with': "Sorgu öncesi geçici adlandırılmış sonuç kümesi (CTE) eksik.",
                        'over': "Satır bazında pencere aralığı tanımlayan ifade eksik.",
                        'partition by': "Pencere hesaplamasını alt gruplara bölen ifade eksik.",
                        'row_number': "Her satıra sıralı numara atayan pencere fonksiyonu eksik.",
                        'rank': "Eşitlikte boşluk bırakan sıralama pencere fonksiyonu eksik.",
                        'dense_rank': "Eşitlikte ardışık numara veren pencere fonksiyonu eksik.",
                        'create view': "Kayıtlı sanal görünüm tanımlayan komut eksik.",
                        'create index': "Arama performansını artıran dizin komutu eksik.",
                        'explain': "Sorgu yürütme planını inceleyen komut eksik.",
                        'begin': "İşlem bütünlüğünü başlatan kontrol komutu eksik.",
                        'commit': "İşlem değişikliğini kalıcı kılan onay komutu eksik.",
                        'rollback': "Değişiklikleri başa veya kayıt noktasına geri alan komut eksik.",
                        'savepoint': "İşlem içi kısmi geri dönüş noktası tanımlayan komut eksik."
                    };
                    return { valid: false, error: lesson.errorMsg || hints[rLow] || "Sorgunuzda görevde beklenen SQL yapısı eksik görünüyor." };
                }
            } else {
                const esc = rLow.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const pat = /^[a-z_]/i.test(rLow) ? new RegExp('\\b' + esc, 'i') : new RegExp(esc, 'i');
                if (!pat.test(cleanNoStr)) {
                    return { valid: false, error: lesson.errorMsg || "Sorgunuzda beklenen fonksiyon çağrısı veya işleç kullanımı eksik." };
                }
            }
        }
    }
    // 8. Yedek Genel Kontrol
    else {
        for (let rule of mustInclude) {
            if (!normClean.includes(normalizeSpaces(rule))) {
                return { valid: false, error: lesson.errorMsg || "Kodunuzda görevde beklenen yapı eksik görünüyor." };
            }
        }
    }

    return { valid: true };
}

function completeCurrentLesson() {
    const langKey = getLanguageKey(selectedLang || (userProfile && userProfile.selectedLanguage) || 'html');
    if (typeof setCourseDataForLang === 'function') {
        courseData = setCourseDataForLang(langKey);
    }
    const lesson = courseData.find(l => l.id === currentLessonId);
    if (!lesson) return;

    syncHeartRegeneration();
    if (userHearts <= 0 && !(userProfile && userProfile.role === 'danisman')) {
        openHeartsModal("💔 Canların tükendi! Dersi tamamlamadan önce 3 soruluk pratikle hemen +1 ❤️ can kazanabilirsin.");
        return;
    }

    const isMiniProject = !!(lesson.isMiniProject || (lesson.title && lesson.title.includes("MİNİ PROJE")) || (lesson.title && lesson.title.includes("BİTİRME PROJESİ")));
    const editorEl = document.getElementById("lesson-code-editor") || document.getElementById("code-editor");
    const rawEditorText = editorEl ? editorEl.value : "";
    const strippedEditorText = stripCodeComments(rawEditorText, langKey).trim();

    const formatHeartFeedback = (hRes) => hRes.lostHeart
        ? `\n\n💔 3 yanlış yaptığın için -1 Can gitti! (Kalan Can: ${hRes.heartsLeft}/${MAX_HEARTS})`
        : `\n\n❤️ Can korundu (Hata Sayacı: ${hRes.mistakesUsed}/${MISTAKES_PER_HEART})`;

    // 1. Sınav Kontrolü (Mini test sorusu varsa)
    if (!isMiniProject && lesson.quiz && lesson.quiz.options && lesson.quiz.options.length > 0) {
        const selected = document.querySelector('input[name="quiz_answer"]:checked');
        if (!selected) {
            showCodPlusDialog("", {
                source: "COD+ IDE · Sistem Doğrulama",
                kind: "warning",
                title: "Mini Test Cevaplanmadı",
                errorDetail: "Dersi tamamlamadan önce sol paneldeki mini test sorusunu işaretlemelisiniz.",
                body: "Doğru şıkkı seçtikten sonra 'Dersi Tamamla' butonuna tekrar basın."
            });
            return;
        }
        
        if (parseInt(selected.value) !== lesson.quiz.correctIndex) {
            currentLessonAttempts++;
            const hRes = registerHeartMistake(lesson);
            const selectedOpt = (lesson.quiz.options[parseInt(selected.value)] || "");
            showCodPlusDialog("", {
                source: "COD+ IDE · Sistem Doğrulama",
                kind: "error",
                title: "Mini Test Cevabı Yanlış",
                errorDetail: "Seçilen şık dersin kavramıyla eşleşmiyor. Teori bölümünü kısaca tekrar gözden geçirin.",
                body: "Doğru seçeneği işaretleyip yeniden deneyebilirsiniz.",
                meta: formatHeartFeedback(hRes).trim(),
                metaLost: !!hRes.lostHeart,
                aiHintPrompt: `"${lesson.title}" dersindeki "${lesson.quiz.question}" sorusunda "${selectedOpt}" seçeneğini seçtim ama yanlış çıktı. Cevabı direkt vermeden mantığını ipucuyla açıklar mısın?`,
                onClose: () => {
                    if (userHearts <= 0) {
                        openHeartsModal("💔 3 yanlış sonucu son canın da tükendi! 3 hızlı soruyu doğru çözerek hemen +1 ❤️ can kazanabilirsin.");
                    }
                }
            });
            checkFailure(lesson);
            return;
        }
    }

    // 2. Kod Boşluk / Şablon Kontrolü
    if (!strippedEditorText) {
        showCodPlusDialog("", {
            source: "COD+ IDE · Sistem Doğrulama",
            kind: "error",
            title: "Kod Alanı Boş",
            errorDetail: "Editörde çalıştırılabilir bir kod bulunamadı.",
            body: "Dersi tamamlamak için görevde istenen kodu editöre yazıp 'Çalıştır' butonuna basın."
        });
        return;
    }
    if (lesson.initialCode && rawEditorText.trim() === lesson.initialCode.trim()) {
        showCodPlusDialog("", {
            source: "COD+ IDE · Sistem Doğrulama",
            kind: "warning",
            title: "Başlangıç Şablonunu Değiştirmediniz",
            errorDetail: "Editördeki kod hâlâ dersin başlangıç şablonuyla aynı.",
            body: "Lütfen dersin görevini yerine getiren kendi kodunuzu yazıp tekrar 'Çalıştır' butonuna basın.",
            aiHintPrompt: `"${lesson.title}" dersinde başlangıç şablonunu nasıl düzenlemem gerekiyor? Kodu yazmadan küçük bir ipucu verir misin?`
        });
        return;
    }

    // 3. Kod Çalıştırıldı mı Kontrolü (TÜM DERSLER İÇİN ZORUNLU!)
    if (!hasRunCurrentCode) {
        showCodPlusDialog("", {
            source: "COD+ IDE · Sistem Doğrulama",
            kind: "warning",
            title: "Önce Kodunuzu Test Edin",
            errorDetail: "Dersi tamamlamadan önce yazdığınız kodu çalıştırmanız gerekiyor.",
            body: "Sağ üstteki yeşil 'Çalıştır' butonuna basarak çıktıyı gözlemleyin, ardından dersi tamamlayın."
        });
        return;
    }

    // 4. Çalıştırma Hatası Kontrolü (SyntaxError veya Runtime Error)
    if (window.lastRunCodeState && window.lastRunCodeState.hasError) {
        currentLessonAttempts++;
        const hRes = registerHeartMistake(lesson);
        const runtimeErr = window.lastRunCodeState.error || 'Sözdizimi hatası';
        showCodPlusDialog("", {
            source: "COD+ IDE · Sistem Doğrulama",
            kind: "error",
            title: "Kodunuzda Çalıştırma Hatası Var",
            errorDetail: runtimeErr,
            body: "Hatayı düzelttikten sonra tekrar 'Çalıştır' butonuna basın.",
            meta: formatHeartFeedback(hRes).trim(),
            metaLost: !!hRes.lostHeart,
            aiHintPrompt: `"${lesson.title}" dersinde şu çalıştırma hatasını aldım: "${runtimeErr}". Yazdığım kod:\n${rawEditorText}\nHatanın nedenini cevabı vermeden ipucuyla açıklar mısın?`,
            onClose: () => {
                if (userHearts <= 0) {
                    openHeartsModal("💔 3 yanlış sonucu son canın da tükendi! 3 hızlı soruyu doğru çözerek hemen +1 ❤️ can kazanabilirsin.");
                }
            }
        });
        checkFailure(lesson);
        return;
    }

    // 5. Kod Çözüm Doğrulaması (Syntax & Task Validator)
    const valResult = validateLessonCodeSolution(rawEditorText, strippedEditorText, lesson, langKey);
    if (!valResult.valid) {
        currentLessonAttempts++;
        const hRes = registerHeartMistake(lesson);
        showCodPlusDialog("", {
            source: "COD+ IDE · Sistem Doğrulama",
            kind: "error",
            title: "Kodunuz Eksik veya Yanlış",
            errorDetail: valResult.error,
            body: "Eksik ya da hatalı kısmı düzeltip 'Çalıştır' butonuna bastıktan sonra tekrar kontrol edin.",
            meta: formatHeartFeedback(hRes).trim(),
            metaLost: !!hRes.lostHeart,
            aiHintPrompt: `"${lesson.title}" dersinde sistem şu doğrulama hatasını verdi: "${valResult.error}". Yazdığım kod:\n${rawEditorText}\nBana cevabı doğrudan vermeden nereyi düzeltmem gerektiğini Sokratik bir ipucuyla anlatır mısın?`,
            onClose: () => {
                if (userHearts <= 0) {
                    openHeartsModal("💔 3 yanlış sonucu son canın da tükendi! 3 hızlı soruyu doğru çözerek hemen +1 ❤️ can kazanabilirsin.");
                }
            }
        });
        checkFailure(lesson);
        return;
    }

    // 6. Başarılı! Dersi tamamla ve Cod+ ödülü ver
    const isLastLesson = currentLessonId === (courseData.length || 30);

    // İlerlemeyi güncelle
    if (lesson.isPractice) {
        unlockedLevel = lesson.nextLessonId;
    } else if (currentLessonId >= unlockedLevel) {
        unlockedLevel = currentLessonId + 1;
    }

    // Gamification Ödül Kazanımı (Mini Proje +30 Elmas, Normal +10 Elmas, 2x XP desteği)
    const xpMult = (typeof isXpBoostActive === 'function' && isXpBoostActive()) ? 2 : 1;
    const earnedXp = 50 * xpMult;
    const earnedGems = isMiniProject ? 30 : 10;
    userXp += earnedXp;
    userGems += earnedGems;
    const streakNote = (typeof markDailyStreakProgress === 'function') ? markDailyStreakProgress() : "";
    saveUserProfileToStorage();
    updateCodPlusStats();

    const rewXpEl = document.getElementById("codplus-rew-xp");
    const rewGemsEl = document.getElementById("codplus-rew-gems");
    if (rewXpEl) rewXpEl.innerHTML = `<span class="rew-icon">⭐</span> +${earnedXp} XP${xpMult > 1 ? ' (2x!)' : ''}`;
    if (rewGemsEl) rewGemsEl.innerHTML = `<span class="rew-icon">💎</span> +${earnedGems} Elmas`;

    // Kutlama Modalı Göster
    const title = isLastLesson ? "Tebrikler! Tüm Kurs Bitti! 🎓" : "Harika Kodladın! 🎉";
    const baseDesc = isLastLesson
        ? `Tüm temelleri ustalıkla tamamladın! (+${earnedXp} XP, +${earnedGems} Elmas)`
        : `"${lesson.title}" dersini başarıyla tamamladın. +${earnedXp} XP ve +${earnedGems} Elmas kazandın!`;
    showCodPlusCelebration(title, baseDesc + (streakNote ? ` ${streakNote}` : ""));
}

function showCodPlusCelebration(title, desc) {
    const modal = document.getElementById("codplus-modal");
    if(!modal) {
        renderRoadmap();
        switchView('map');
        return;
    }

    document.getElementById("codplus-modal-title").innerText = title;
    document.getElementById("codplus-modal-desc").innerText = desc;

    // Sonraki derse doğrudan geçiş butonu yönetimi (dinamik ders uzunluğuna göre 30 veya 40 ders uyumlu)
    const nextBtn = document.getElementById("codplus-btn-next-lesson");
    const nextText = document.getElementById("codplus-next-text");
    const nextLesson = (typeof courseData !== 'undefined' && Array.isArray(courseData))
        ? courseData.find(l => !l.isHidden && l.id > currentLessonId)
        : null;
    if (nextBtn) {
        if (nextLesson) {
            nextBtn.style.display = "flex";
            if (nextText) nextText.innerText = `Sonraki Derse Geç (${nextLesson.id}. Ders) 🚀`;
        } else {
            nextBtn.style.display = "none";
        }
    }

    modal.classList.remove("hidden");
}

function goToNextLessonDirectly(fromCelebration = false) {
    const modal = document.getElementById("codplus-modal");

    const langKey = getLanguageKey(selectedLang || (userProfile && userProfile.selectedLanguage) || 'html');
    if (typeof setCourseDataForLang === 'function') {
        courseData = setCourseDataForLang(langKey);
    }
    const currentId = currentLessonId || 1;
    const nextLesson = courseData.find(l => l.id > currentId);

    if (nextLesson && !fromCelebration && nextLesson.id > unlockedLevel) {
        alert("🔒 Önce mevcut dersin mini testini ve kodlama görevini başarıyla tamamlayıp 'Dersi Tamamla' butonuna basmalısınız!");
        return;
    }

    if (modal) modal.classList.add("hidden");

    if (nextLesson) {
        startLesson(nextLesson.id);
    } else {
        renderRoadmap();
        switchView('map');
        scrollToActiveLesson(currentId);
    }
}

function closeCodPlusModal() {
    const modal = document.getElementById("codplus-modal");
    if (modal) modal.classList.add("hidden");
    renderRoadmap();
    switchView('map');
    scrollToActiveLesson(currentLessonId || unlockedLevel);
}

function loadHeartsState() {
    try {
        const raw = localStorage.getItem("codplus_hearts_state");
        if (raw) {
            const st = JSON.parse(raw);
            if (typeof st.hearts === "number") userHearts = Math.max(0, Math.min(MAX_HEARTS, st.hearts));
            if (typeof st.mistakeCount === "number") heartMistakeCount = Math.max(0, st.mistakeCount);
            nextHeartAt = (typeof st.nextHeartAt === "number" && st.nextHeartAt > 0) ? st.nextHeartAt : null;
        }
    } catch (e) {}
}

function saveHeartsState() {
    try {
        localStorage.setItem("codplus_hearts_state", JSON.stringify({
            hearts: userHearts,
            mistakeCount: heartMistakeCount,
            nextHeartAt: nextHeartAt
        }));
    } catch (e) {}
}

function syncHeartRegeneration(nowMs = Date.now()) {
    let changed = false;
    if (userHearts >= MAX_HEARTS) {
        if (userHearts !== MAX_HEARTS || nextHeartAt !== null) {
            userHearts = MAX_HEARTS;
            nextHeartAt = null;
            changed = true;
        }
    } else {
        if (!nextHeartAt) {
            nextHeartAt = nowMs + HEART_REGEN_MS;
            changed = true;
        }
        while (userHearts < MAX_HEARTS && nextHeartAt && nowMs >= nextHeartAt) {
            userHearts++;
            changed = true;
            nextHeartAt = (userHearts < MAX_HEARTS) ? (nextHeartAt + HEART_REGEN_MS) : null;
        }
    }
    if (changed) saveHeartsState();
    return changed;
}

function formatCountdownMs(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function registerHeartMistake(lesson) {
    syncHeartRegeneration();
    heartMistakeCount++;
    let lostHeart = false;
    if (heartMistakeCount >= MISTAKES_PER_HEART) {
        heartMistakeCount = 0;
        userHearts = Math.max(0, userHearts - 1);
        lostHeart = true;
        if (userHearts < MAX_HEARTS && !nextHeartAt) {
            nextHeartAt = Date.now() + HEART_REGEN_MS;
        }
    }
    saveHeartsState();
    saveUserProfileToStorage();
    updateCodPlusStats();
    return {
        lostHeart,
        mistakesUsed: heartMistakeCount,
        remainingBeforeLoss: MISTAKES_PER_HEART - heartMistakeCount,
        heartsLeft: userHearts
    };
}

function updateCodPlusStats() {
    syncHeartRegeneration();
    const elStreak = document.getElementById("user-streak");
    const elGems = document.getElementById("user-gems");
    const elXp = document.getElementById("user-xp");
    const elHearts = document.getElementById("user-hearts");
    const elHeartsTimer = document.getElementById("user-hearts-timer");
    const elXpBoost = document.getElementById("user-xp-boost-timer");
    const elFreezeBadge = document.getElementById("user-freeze-badge");

    if(elStreak) elStreak.innerText = userStreak;
    if(elGems) elGems.innerText = userGems;
    if(elXp) elXp.innerText = userXp;
    if(elHearts) elHearts.innerText = `${userHearts}/${MAX_HEARTS}`;
    if (elHeartsTimer) {
        if (userHearts < MAX_HEARTS && nextHeartAt) {
            elHeartsTimer.style.display = "inline";
            elHeartsTimer.innerText = formatCountdownMs(nextHeartAt - Date.now());
        } else {
            elHeartsTimer.style.display = "none";
        }
    }
    if (elXpBoost) {
        if (typeof isXpBoostActive === "function" && isXpBoostActive()) {
            elXpBoost.style.display = "inline";
            elXpBoost.innerText = `⚡2x ${formatCountdownMs(shopState.xpBoostUntil - Date.now())}`;
        } else {
            elXpBoost.style.display = "none";
        }
    }
    if (elFreezeBadge) {
        if (typeof shopState !== "undefined" && shopState.streakFreezes > 0) {
            elFreezeBadge.style.display = "inline";
            elFreezeBadge.innerText = `❄️${shopState.streakFreezes}`;
        } else {
            elFreezeBadge.style.display = "none";
        }
    }
    const shopHeartsEl = document.getElementById("shop-hearts-val");
    if (shopHeartsEl) shopHeartsEl.innerText = `${userHearts}/${MAX_HEARTS}`;
    const shopGemsEl = document.getElementById("shop-gems-val");
    if (shopGemsEl) shopGemsEl.innerText = userGems;
    const shopStreakEl = document.getElementById("shop-streak-val");
    if (shopStreakEl) shopStreakEl.innerText = userStreak;
    const shopFreezeEl = document.getElementById("shop-freeze-val");
    if (shopFreezeEl) shopFreezeEl.innerText = typeof shopState !== "undefined" ? shopState.streakFreezes : 0;
}

function startHeartRegenTicker() {
    if (window._heartTickerStarted) return;
    window._heartTickerStarted = true;
    setInterval(() => {
        const prevHearts = userHearts;
        syncHeartRegeneration();
        const elHearts = document.getElementById("user-hearts");
        const elHeartsTimer = document.getElementById("user-hearts-timer");
        const elXpBoost = document.getElementById("user-xp-boost-timer");
        if (elHearts && prevHearts !== userHearts) {
            elHearts.innerText = `${userHearts}/${MAX_HEARTS}`;
        }
        if (elHeartsTimer) {
            if (userHearts < MAX_HEARTS && nextHeartAt) {
                elHeartsTimer.style.display = "inline";
                elHeartsTimer.innerText = formatCountdownMs(nextHeartAt - Date.now());
            } else {
                elHeartsTimer.style.display = "none";
            }
        }
        if (elXpBoost) {
            if (typeof isXpBoostActive === "function" && isXpBoostActive()) {
                elXpBoost.style.display = "inline";
                elXpBoost.innerText = `⚡2x ${formatCountdownMs(shopState.xpBoostUntil - Date.now())}`;
            } else {
                elXpBoost.style.display = "none";
            }
        }
        const heartsModal = document.getElementById("hearts-modal");
        if (heartsModal && !heartsModal.classList.contains("hidden")) {
            renderHeartsModalStatus();
        }
        const shopModal = document.getElementById("shop-modal");
        if (shopModal && !shopModal.classList.contains("hidden")) {
            const liveXpTimer = document.getElementById("shop-xp-live-timer");
            if (liveXpTimer) {
                liveXpTimer.innerText = isXpBoostActive()
                    ? `Aktif! Kalan: ${formatCountdownMs(shopState.xpBoostUntil - Date.now())}`
                    : "Pasif (15 dk / 60 💎)";
            }
        }
    }, 1000);
}

function renderHeartsModalStatus() {
    const row = document.getElementById("hearts-visual-row");
    if (row) {
        let html = "";
        for (let i = 0; i < MAX_HEARTS; i++) {
            const filled = i < userHearts;
            html += `<span class="heart-slot ${filled ? 'filled' : 'empty'}"><i class="fa-solid fa-heart" style="color:${filled ? '#fb7185' : '#64748b'};"></i></span>`;
        }
        row.innerHTML = html;
    }
    const mPill = document.getElementById("hearts-mistake-pill");
    if (mPill) {
        mPill.innerText = `Hata Sayacı: ${heartMistakeCount} / ${MISTAKES_PER_HEART} (Her ${MISTAKES_PER_HEART} yanlışta 1 can gider)`;
    }
    const regenEl = document.getElementById("hearts-regen-status");
    if (regenEl) {
        if (userHearts >= MAX_HEARTS) {
            regenEl.innerText = `⏱️ Canların tamamen dolu (${userHearts}/${MAX_HEARTS})`;
        } else if (nextHeartAt) {
            regenEl.innerText = `⏱️ Sonraki +1 ❤️ can için kalan süre: ${formatCountdownMs(nextHeartAt - Date.now())} (30 dk yenileme)`;
        }
    }
    const startBtn = document.getElementById("hearts-practice-start-btn");
    if (startBtn) {
        if (userHearts >= MAX_HEARTS) {
            startBtn.disabled = true;
            startBtn.style.opacity = "0.55";
            startBtn.style.cursor = "not-allowed";
            startBtn.innerHTML = `<i class="fa-solid fa-heart"></i> Canların Zaten Dolu (5/5)`;
        } else {
            startBtn.disabled = false;
            startBtn.style.opacity = "1";
            startBtn.style.cursor = "pointer";
            startBtn.innerHTML = `<i class="fa-solid fa-brain"></i> 3 Soruluk Pratikle +1 Can Kazan`;
        }
    }
}

function openHeartsModal(noticeMsg = "") {
    syncHeartRegeneration();
    updateCodPlusStats();
    const modal = document.getElementById("hearts-modal");
    if (!modal) return;
    const noticeEl = document.getElementById("hearts-modal-notice");
    const successEl = document.getElementById("hearts-modal-success");
    if (noticeEl) {
        if (noticeMsg) {
            noticeEl.innerText = noticeMsg;
            noticeEl.style.display = "block";
        } else {
            noticeEl.style.display = "none";
        }
    }
    if (successEl) successEl.style.display = "none";
    document.getElementById("hearts-status-area").style.display = "block";
    document.getElementById("hearts-practice-area").style.display = "none";
    renderHeartsModalStatus();
    modal.classList.remove("hidden");
}

function closeHeartsModal() {
    heartPracticeState = null;
    const modal = document.getElementById("hearts-modal");
    if (modal) modal.classList.add("hidden");
}

function buildHeartPracticeQuestions(count = 3) {
    const langKey = getLanguageKey(selectedLang || (userProfile && userProfile.selectedLanguage) || 'html');
    const lessons = (typeof getActiveCourseData === 'function') ? getActiveCourseData(langKey) : (courseData || []);
    const unlockedCap = Math.max(unlockedLevel || 1, 3);

    const makePool = (list) => list
        .filter(l => l && l.quiz && l.quiz.question && Array.isArray(l.quiz.options) && l.quiz.options.length >= 2)
        .map(l => ({
            lessonTitle: l.title || `${langKey.toUpperCase()} Ders ${l.id}`,
            question: l.quiz.question,
            options: l.quiz.options.slice(),
            correctIndex: l.quiz.correctIndex
        }));

    let pool = makePool(lessons.filter(l => l.id <= unlockedCap));
    if (pool.length < count) {
        pool = makePool(lessons);
    }
    if (pool.length < count && typeof quizBank !== 'undefined' && Array.isArray(quizBank[langKey])) {
        const bankPool = quizBank[langKey].map(q => ({
            lessonTitle: `${langKey.toUpperCase()} Tekrar`,
            question: q.question,
            options: q.options.slice(),
            correctIndex: q.correctIndex
        }));
        pool = pool.concat(bankPool);
    }

    // Karıştır ve benzersiz 'count' soru seç
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, count);
}

function startHeartPractice() {
    if (userHearts >= MAX_HEARTS) return;
    const questions = buildHeartPracticeQuestions(3);
    if (!questions.length) {
        alert("Pratik sorusu bulunamadı.");
        return;
    }
    heartPracticeState = { questions, index: 0, locked: false };
    const statusArea = document.getElementById("hearts-status-area");
    const practiceArea = document.getElementById("hearts-practice-area");
    const noticeEl = document.getElementById("hearts-modal-notice");
    const successEl = document.getElementById("hearts-modal-success");
    if (noticeEl) noticeEl.style.display = "none";
    if (successEl) successEl.style.display = "none";
    if (statusArea) statusArea.style.display = "none";
    if (practiceArea) practiceArea.style.display = "block";
    renderHeartPracticeQuestion();
}

function cancelHeartPractice() {
    heartPracticeState = null;
    const statusArea = document.getElementById("hearts-status-area");
    const practiceArea = document.getElementById("hearts-practice-area");
    if (practiceArea) practiceArea.style.display = "none";
    if (statusArea) statusArea.style.display = "block";
    renderHeartsModalStatus();
}

function renderHeartPracticeQuestion() {
    if (!heartPracticeState) return;
    const { questions, index } = heartPracticeState;
    const q = questions[index];
    if (!q) return;

    const badge = document.getElementById("hp-step-badge");
    const tag = document.getElementById("hp-lesson-tag");
    const bar = document.getElementById("hp-progress-bar");
    const qEl = document.getElementById("hp-question-text");
    const optsEl = document.getElementById("hp-options-container");
    const fbEl = document.getElementById("hp-feedback");

    if (badge) badge.innerText = `Soru ${index + 1} / ${questions.length}`;
    if (tag) tag.innerText = q.lessonTitle;
    if (bar) bar.style.width = `${Math.round(((index + 1) / questions.length) * 100)}%`;
    if (qEl) qEl.innerText = q.question;
    if (fbEl) fbEl.innerText = "";
    if (optsEl) {
        optsEl.innerHTML = q.options.map((opt, idx) =>
            `<button type="button" class="hp-option-btn" onclick="answerHeartPractice(${idx}, this)">${escapeHtml(opt)}</button>`
        ).join("");
    }
}

function answerHeartPractice(selectedIdx, btnEl) {
    if (!heartPracticeState || heartPracticeState.locked) return;
    const { questions, index } = heartPracticeState;
    const q = questions[index];
    const fbEl = document.getElementById("hp-feedback");

    if (selectedIdx !== q.correctIndex) {
        if (btnEl) btnEl.classList.add("wrong");
        if (fbEl) {
            fbEl.style.color = "#fda4af";
            fbEl.innerText = "❌ Yanlış cevap — pratikte can gitmez, doğru seçeneği bulabilirsin!";
        }
        return;
    }

    heartPracticeState.locked = true;
    if (btnEl) btnEl.classList.add("correct");
    if (fbEl) {
        fbEl.style.color = "#6ee7b7";
        fbEl.innerText = "✅ Doğru!";
    }

    const advance = () => {
        if (!heartPracticeState) return;
        heartPracticeState.index++;
        heartPracticeState.locked = false;
        if (heartPracticeState.index >= heartPracticeState.questions.length) {
            userHearts = Math.min(MAX_HEARTS, userHearts + 1);
            if (userHearts >= MAX_HEARTS) nextHeartAt = null;
            else if (!nextHeartAt) nextHeartAt = Date.now() + HEART_REGEN_MS;
            saveHeartsState();
            saveUserProfileToStorage();
            updateCodPlusStats();
            heartPracticeState = null;

            const statusArea = document.getElementById("hearts-status-area");
            const practiceArea = document.getElementById("hearts-practice-area");
            const successEl = document.getElementById("hearts-modal-success");
            if (practiceArea) practiceArea.style.display = "none";
            if (statusArea) statusArea.style.display = "block";
            if (successEl) {
                successEl.innerText = `🎉 Tebrikler! 3 hızlı soruyu doğru çözdün ve +1 ❤️ Can kazandın! (Mevcut Can: ${userHearts}/${MAX_HEARTS})`;
                successEl.style.display = "block";
            }
            renderHeartsModalStatus();
        } else {
            renderHeartPracticeQuestion();
        }
    };

    if (typeof window !== 'undefined' && window._syncPracticeTest) {
        advance();
    } else {
        setTimeout(advance, 450);
    }
}

// ============================================================
// COD+ ELMAS EKONOMİSİ, SERİ HEDEFLERİ VE MAĞAZA SİSTEMİ
// ============================================================
const SHOP_FRAMES = {
    siber_mimar: { id: 'siber_mimar', name: 'Siber Mimar', price: 75, icon: '💠', color: '#38bdf8', desc: 'Neon siber çerçeve ve Siber Mimar unvanı.' },
    altin_usta: { id: 'altin_usta', name: 'Altın Kod Ustası', price: 110, icon: '👑', color: '#fbbf24', desc: 'Parlayan altın çerçeve ve Altın Kod Ustası unvanı.' },
    galaksi_lideri: { id: 'galaksi_lideri', name: 'Galaksi Lideri', price: 150, icon: '🌌', color: '#e879f9', desc: 'Galaksi auralı çerçeve ve Galaksi Lideri unvanı.' }
};

const SHOP_CODPLUS_THEMES = {
    cyber_blue: { id: 'cyber_blue', name: 'Siber Mavi', price: 0, accent: '#00f2fe', desc: 'Varsayılan COD+ Asistan neon mavi robot ışığı.' },
    emerald: { id: 'emerald', name: 'Zümrüt Yeşil', price: 100, accent: '#10b981', desc: 'Canlı zümrüt yeşili COD+ Asistan göz ve anten rengi.' },
    neon_purple: { id: 'neon_purple', name: 'Mor Neon', price: 100, accent: '#c084fc', desc: 'Fütüristik mor neon enerji halkası.' },
    gold: { id: 'gold', name: 'Altın Parıltı', price: 100, accent: '#fbbf24', desc: 'Prestijli altın sarısı COD+ Asistan teması.' }
};

const SHOP_TL_PACKS = [
    { id: 'pack_100', name: 'Başlangıç Paketi', gems: 100, bonus: 0, priceTL: '₺29,90', tag: '' },
    { id: 'pack_330', name: 'Popüler Paket', gems: 300, bonus: 30, priceTL: '₺69,90', tag: 'En Popüler' },
    { id: 'pack_850', name: 'Usta Paketi', gems: 750, bonus: 100, priceTL: '₺149,90', tag: '+100 Bonus' },
    { id: 'pack_2400', name: 'Efsane Paketi', gems: 2000, bonus: 400, priceTL: '₺349,90', tag: 'En Avantajlı' }
];

let shopActiveTab = 'boosts';
let shopState = {
    streakFreezes: 0,
    brokenStreak: 0,
    lastActiveDate: null,
    activeStreakGoal: { days: 7, isDirect: true },
    claimedStreakGoals: [],
    xpBoostUntil: null,
    ownedFrames: [],
    equippedFrame: null,
    ownedCodPlusThemes: ['cyber_blue'],
    equippedCodPlusTheme: 'cyber_blue'
};

function getLocalDateStr(ts = Date.now()) {
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function diffDaysStr(fromDateStr, toDateStr) {
    if (!fromDateStr || !toDateStr) return 0;
    const a = new Date(`${fromDateStr}T00:00:00Z`).getTime();
    const b = new Date(`${toDateStr}T00:00:00Z`).getTime();
    return Math.round((b - a) / 86400000);
}

function loadShopState() {
    try {
        const raw = localStorage.getItem("codplus_shop_state");
        if (raw) {
            const parsed = JSON.parse(raw);
            shopState = { ...shopState, ...parsed };
            if (!Array.isArray(shopState.ownedCodPlusThemes) || !shopState.ownedCodPlusThemes.includes('cyber_blue')) {
                shopState.ownedCodPlusThemes = ['cyber_blue', ...(shopState.ownedCodPlusThemes || [])];
            }
            if (!Array.isArray(shopState.claimedStreakGoals)) shopState.claimedStreakGoals = [];
            if (!Array.isArray(shopState.ownedFrames)) shopState.ownedFrames = [];
        }
    } catch (e) {}
}

function saveShopState() {
    try {
        localStorage.setItem("codplus_shop_state", JSON.stringify(shopState));
    } catch (e) {}
}

function isXpBoostActive(nowMs = Date.now()) {
    return !!(shopState.xpBoostUntil && nowMs < shopState.xpBoostUntil);
}

function getStreakGoalReward(days, claimedList = shopState.claimedStreakGoals) {
    const claimed = claimedList || [];
    if (days === 7) return 25;
    if (days === 14) return claimed.includes(7) ? 50 : 60;
    if (days === 30) return (claimed.includes(7) || claimed.includes(14)) ? 100 : 140;
    return 25;
}

function selectStreakGoal(days) {
    if (![7, 14, 30].includes(days)) return;
    if (shopState.claimedStreakGoals.includes(days)) {
        showShopToast("Bu seri hedefi zaten tamamlanıp ödülü alındı.", true);
        return;
    }
    const isDirect = (days === 14 && !shopState.claimedStreakGoals.includes(7)) ||
                     (days === 30 && !shopState.claimedStreakGoals.includes(7) && !shopState.claimedStreakGoals.includes(14)) ||
                     days === 7;
    shopState.activeStreakGoal = { days, isDirect };
    saveShopState();
    saveUserProfileToStorage();
    const rew = getStreakGoalReward(days);
    showShopToast(`🎯 Yeni seri hedefin ${days} gün olarak seçildi (Ödül: +${rew} 💎)!`);
    renderShopModalContent();
}

function claimStreakGoalReward() {
    const goalDays = shopState.activeStreakGoal ? shopState.activeStreakGoal.days : 7;
    if (shopState.claimedStreakGoals.includes(goalDays)) {
        showShopToast("Bu hedef ödülü zaten alınmış.", true);
        return;
    }
    if (userStreak < goalDays) {
        showShopToast(`Bu ödülü almak için en az ${goalDays} günlük seriye ulaşmalısın (Şu an: ${userStreak} gün).`, true);
        return;
    }
    const reward = getStreakGoalReward(goalDays);
    userGems += reward;
    shopState.claimedStreakGoals.push(goalDays);
    const nextGoal = [7, 14, 30].find(d => !shopState.claimedStreakGoals.includes(d));
    if (nextGoal) {
        shopState.activeStreakGoal = { days: nextGoal, isDirect: false };
    }
    saveShopState();
    saveUserProfileToStorage();
    updateCodPlusStats();
    showShopToast(`🎉 Tebrikler! ${goalDays} günlük seri hedefini tamamladın ve +${reward} 💎 kazandın!`);
    renderShopModalContent();
}

function syncDailyStreak(todayStr = getLocalDateStr()) {
    if (!shopState.lastActiveDate) {
        if (userStreak > 0) {
            shopState.lastActiveDate = todayStr;
            saveShopState();
        }
        return { status: 'init' };
    }
    const diff = diffDaysStr(shopState.lastActiveDate, todayStr);
    if (diff <= 1) {
        return { status: 'ok' };
    }
    if (diff === 2 && shopState.streakFreezes > 0 && userStreak > 0) {
        shopState.streakFreezes--;
        const yestTs = new Date(`${todayStr}T00:00:00Z`).getTime() - 86400000;
        shopState.lastActiveDate = getLocalDateStr(yestTs);
        saveShopState();
        saveUserProfileToStorage();
        updateCodPlusStats();
        return { status: 'frozen', freezesLeft: shopState.streakFreezes };
    }
    if (userStreak > 0) {
        shopState.brokenStreak = userStreak;
        userStreak = 0;
        saveShopState();
        saveUserProfileToStorage();
        updateCodPlusStats();
        return { status: 'broken', brokenStreak: shopState.brokenStreak };
    }
    return { status: 'idle' };
}

function markDailyStreakProgress(todayStr = getLocalDateStr()) {
    syncDailyStreak(todayStr);
    let note = "";
    if (shopState.lastActiveDate !== todayStr) {
        userStreak++;
        shopState.lastActiveDate = todayStr;
        if (shopState.brokenStreak > 0 && userStreak >= shopState.brokenStreak) {
            shopState.brokenStreak = 0;
        }
        saveShopState();
    }
    const goalDays = shopState.activeStreakGoal ? shopState.activeStreakGoal.days : 7;
    if (userStreak >= goalDays && !shopState.claimedStreakGoals.includes(goalDays)) {
        const reward = getStreakGoalReward(goalDays);
        note = `🎯 ${goalDays} günlük seri hedefine ulaştın! Mağazadan +${reward} 💎 ödülünü alabilirsin!`;
    }
    return note;
}

function showShopToast(msg, isError = false) {
    const el = document.getElementById("shop-toast");
    if (!el) return;
    el.innerText = msg;
    el.className = `shop-toast${isError ? ' err' : ''}`;
    el.style.display = "block";
}

function buyStreakFreeze() {
    if (shopState.streakFreezes >= 2) {
        showShopToast("En fazla 2 adet Seri Dondurma biriktirebilirsin (2/2).", true);
        return;
    }
    if (userGems < 70) {
        showShopToast("Yetersiz elmas! Seri Dondurma için 70 💎 gerekiyor.", true);
        return;
    }
    userGems -= 70;
    shopState.streakFreezes++;
    saveShopState();
    saveUserProfileToStorage();
    updateCodPlusStats();
    showShopToast(`❄️ Seri Dondurma alındı! (${shopState.streakFreezes}/2 aktif koruma)`);
    renderShopModalContent();
}

function buyStreakRestore() {
    if (!shopState.brokenStreak || shopState.brokenStreak <= 0) {
        showShopToast("Şu an kurtarılacak kırılmış bir seri bulunmuyor.", true);
        return;
    }
    if (userGems < 80) {
        showShopToast("Yetersiz elmas! Seri Geri Yükleme için 80 💎 gerekiyor.", true);
        return;
    }
    userGems -= 80;
    const restored = shopState.brokenStreak;
    userStreak = Math.max(userStreak, restored);
    shopState.brokenStreak = 0;
    shopState.lastActiveDate = getLocalDateStr();
    saveShopState();
    saveUserProfileToStorage();
    updateCodPlusStats();
    showShopToast(`♻️ Harika! ${restored} günlük serin başarıyla geri yüklendi!`);
    renderShopModalContent();
}

function buyXpBoost() {
    if (userGems < 60) {
        showShopToast("Yetersiz elmas! 2x XP Güçlendiricisi için 60 💎 gerekiyor.", true);
        return;
    }
    userGems -= 60;
    const baseMs = Math.max(Date.now(), shopState.xpBoostUntil || 0);
    shopState.xpBoostUntil = baseMs + 15 * 60 * 1000;
    saveShopState();
    saveUserProfileToStorage();
    updateCodPlusStats();
    showShopToast("⚡ 2x XP Güçlendiricisi 15 dakika boyunca aktif edildi!");
    renderShopModalContent();
}

function buyOrEquipFrame(frameId) {
    const frame = SHOP_FRAMES[frameId];
    if (!frame) return;
    if (!shopState.ownedFrames.includes(frameId)) {
        if (userGems < frame.price) {
            showShopToast(`Yetersiz elmas! ${frame.name} için ${frame.price} 💎 gerekiyor.`, true);
            return;
        }
        userGems -= frame.price;
        shopState.ownedFrames.push(frameId);
        shopState.equippedFrame = frameId;
        showShopToast(`${frame.icon} "${frame.name}" açıldı ve profiline kuşanıldı!`);
    } else {
        shopState.equippedFrame = (shopState.equippedFrame === frameId) ? null : frameId;
        showShopToast(shopState.equippedFrame ? `${frame.icon} "${frame.name}" kuşanıldı!` : "Çerçeve çıkarıldı.");
    }
    saveShopState();
    saveUserProfileToStorage();
    updateCodPlusStats();
    renderShopModalContent();
}

function applyCodPlusTheme() {
    const theme = SHOP_CODPLUS_THEMES[shopState.equippedCodPlusTheme] || SHOP_CODPLUS_THEMES.cyber_blue;
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    const selectors = '#sidebar-ai-trigger svg, .codplus-mascot-banner svg, #codplus-modal svg, #codplus-ai-widget svg';
    document.querySelectorAll(selectors).forEach(svg => {
        svg.querySelectorAll('[fill], [stroke]').forEach(node => {
            if (node.dataset && node.dataset.codplusAccent === '1') {
                if (node.getAttribute('fill') && node.getAttribute('fill') !== 'none') node.setAttribute('fill', theme.accent);
                if (node.getAttribute('stroke') && node.getAttribute('stroke') !== 'none') node.setAttribute('stroke', theme.accent);
                return;
            }
            const f = (node.getAttribute('fill') || '').toLowerCase();
            const s = (node.getAttribute('stroke') || '').toLowerCase();
            if (f === '#00f2fe' || s === '#00f2fe') {
                if (node.dataset) node.dataset.codplusAccent = '1';
                if (f === '#00f2fe') node.setAttribute('fill', theme.accent);
                if (s === '#00f2fe') node.setAttribute('stroke', theme.accent);
            }
        });
    });
}

function buyOrEquipCodPlusTheme(themeId) {
    const theme = SHOP_CODPLUS_THEMES[themeId];
    if (!theme) return;
    if (!shopState.ownedCodPlusThemes.includes(themeId)) {
        if (userGems < theme.price) {
            showShopToast(`Yetersiz elmas! ${theme.name} teması için ${theme.price} 💎 gerekiyor.`, true);
            return;
        }
        userGems -= theme.price;
        shopState.ownedCodPlusThemes.push(themeId);
        shopState.equippedCodPlusTheme = themeId;
        showShopToast(`COD+ Asistan "${theme.name}" teması açıldı ve uygulandı!`);
    } else {
        shopState.equippedCodPlusTheme = themeId;
        showShopToast(`COD+ Asistan "${theme.name}" teması seçildi!`);
    }
    applyCodPlusTheme();
    saveShopState();
    saveUserProfileToStorage();
    updateCodPlusStats();
    renderShopModalContent();
}

function openTlPackCheckout(packId) {
    const pack = SHOP_TL_PACKS.find(p => p.id === packId);
    const box = document.getElementById("shop-checkout-box");
    if (!pack || !box) return;
    const totalGems = pack.gems + pack.bonus;
    box.style.display = "block";
    box.innerHTML = `
        <div style="font-size:13.5px; font-weight:800; color:#f8fafc; margin-bottom:4px;">💳 Ödeme Onayı (Demo Simülasyon)</div>
        <div style="font-size:12px; color:#cbd5e1; line-height:1.45; margin-bottom:10px;">
            <strong>${escapeHtml(pack.name)}</strong> — <strong>${totalGems} 💎 Elmas</strong> (${pack.priceTL})<br>
            <span style="color:#94a3b8; font-size:11px;">Not: Bu ödeme adımı test/demo modundadır; gerçek kart tahsilatı yapılmaz.</span>
        </div>
        <div style="display:flex; gap:8px;">
            <button type="button" class="shop-buy-btn equipped" style="flex:1; padding:9px;" onclick="confirmTlPackPurchase('${pack.id}')">✅ Demo Ödemeyi Onayla (+${totalGems} 💎)</button>
            <button type="button" onclick="cancelTlPackCheckout()" style="padding:9px 12px; border-radius:10px; background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.14); color:#cbd5e1; font-size:12px; cursor:pointer;">İptal</button>
        </div>
    `;
}

function cancelTlPackCheckout() {
    const box = document.getElementById("shop-checkout-box");
    if (box) box.style.display = "none";
}

function confirmTlPackPurchase(packId) {
    const pack = SHOP_TL_PACKS.find(p => p.id === packId);
    if (!pack) return;
    const totalGems = pack.gems + pack.bonus;
    userGems += totalGems;
    cancelTlPackCheckout();
    saveUserProfileToStorage();
    updateCodPlusStats();
    showShopToast(`💎 Başarılı! ${pack.name} ile hesabına +${totalGems} Elmas eklendi!`);
    renderShopModalContent();
}

function switchShopTab(tabName) {
    shopActiveTab = tabName;
    ['boosts', 'frames', 'codplus', 'buygems'].forEach(t => {
        const btn = document.getElementById(`shop-tab-btn-${t}`);
        if (btn) btn.classList.toggle('active', t === tabName);
    });
    cancelTlPackCheckout();
    renderShopModalContent();
}

function renderShopModalContent() {
    const container = document.getElementById("shop-tab-content");
    if (!container) return;

    if (shopActiveTab === 'boosts') {
        const activeDays = shopState.activeStreakGoal ? shopState.activeStreakGoal.days : 7;
        const activeReward = getStreakGoalReward(activeDays);
        const goalClaimed = shopState.claimedStreakGoals.includes(activeDays);
        const canClaimGoal = !goalClaimed && userStreak >= activeDays;
        const xpActive = isXpBoostActive();

        const goalBtns = [7, 14, 30].map(d => {
            const isClaimed = shopState.claimedStreakGoals.includes(d);
            const isSel = activeDays === d && !isClaimed;
            const rew = getStreakGoalReward(d);
            return `
                <button type="button" class="shop-goal-btn ${isSel ? 'active' : ''} ${isClaimed ? 'claimed' : ''}" onclick="selectStreakGoal(${d})">
                    <span><i class="fa-solid fa-fire" style="color:#fbbf24; font-size:11px;"></i> ${d} Gün</span>
                    <span style="font-size:10.5px;">${isClaimed ? 'Alındı' : `+${rew} Elmas`}</span>
                </button>
            `;
        }).join('');

        container.innerHTML = `
            <div class="shop-section-box">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                    <div>
                        <div style="font-size:13.5px; font-weight:600; color:#f1f5f9;"><i class="fa-solid fa-bullseye" style="color:#93c5fd; margin-right:6px;"></i>Seri Hedefi Seç &amp; Elmas Kazan</div>
                        <div style="font-size:11.5px; color:#94a3b8; margin-top:2px;">
                            Direkt 14 gün seçersen <strong style="color:#cbd5e1;">+60 Elmas</strong>, 7→14 sırayla gidersen 25+50 Elmas kazanırsın.
                        </div>
                    </div>
                    ${canClaimGoal ? `<button type="button" class="shop-buy-btn claim" onclick="claimStreakGoalReward()"><i class="fa-solid fa-gift"></i> Al (+${activeReward})</button>` : ''}
                </div>
                <div class="shop-goal-grid">${goalBtns}</div>
                <div style="font-size:11.5px; color:#94a3b8; margin-top:8px;">
                    Aktif Hedef: <strong style="color:#e2e8f0;">${activeDays} Gün</strong> — İlerleme: <strong style="color:#e2e8f0;">${userStreak} / ${activeDays} Gün</strong>
                </div>
            </div>

            <div class="shop-card">
                <div class="shop-card-left">
                    <div class="shop-item-icon"><i class="fa-regular fa-snowflake" style="color:#7dd3fc;"></i></div>
                    <div>
                        <div class="shop-item-title">Seri Dondurma (${shopState.streakFreezes}/2)</div>
                        <div class="shop-item-desc">1 gün giriş yapamasan bile serini otomatik korur. En fazla 2 adet biriktirilir.</div>
                    </div>
                </div>
                <button type="button" class="shop-buy-btn ${shopState.streakFreezes >= 2 ? 'disabled' : ''}" ${shopState.streakFreezes >= 2 ? 'disabled' : ''} onclick="buyStreakFreeze()">70 <i class="fa-regular fa-gem" style="font-size:11px;"></i></button>
            </div>

            <div class="shop-card">
                <div class="shop-card-left">
                    <div class="shop-item-icon"><i class="fa-solid fa-rotate-left" style="color:#6ee7b7;"></i></div>
                    <div>
                        <div class="shop-item-title">Seri Geri Yükleme</div>
                        <div class="shop-item-desc">${shopState.brokenStreak > 0 ? `Kırılan <strong>${shopState.brokenStreak} günlük</strong> serini tek tıkla geri kurtar!` : 'Şu an kırılmış seri yok (Seri kırılınca aktif olur).'}</div>
                    </div>
                </div>
                <button type="button" class="shop-buy-btn ${shopState.brokenStreak <= 0 ? 'disabled' : ''}" ${shopState.brokenStreak <= 0 ? 'disabled' : ''} onclick="buyStreakRestore()">80 <i class="fa-regular fa-gem" style="font-size:11px;"></i></button>
            </div>

            <div class="shop-card">
                <div class="shop-card-left">
                    <div class="shop-item-icon"><i class="fa-solid fa-bolt" style="color:#fcd34d;"></i></div>
                    <div>
                        <div class="shop-item-title">2x XP Güçlendirici</div>
                        <div class="shop-item-desc">15 dk boyunca tüm ders ve düellolardan 2 kat XP! <span id="shop-xp-live-timer" style="color:#fde68a; font-weight:600;">${xpActive ? `Aktif! Kalan: ${formatCountdownMs(shopState.xpBoostUntil - Date.now())}` : ''}</span></div>
                    </div>
                </div>
                <button type="button" class="shop-buy-btn" onclick="buyXpBoost()">60 <i class="fa-regular fa-gem" style="font-size:11px;"></i></button>
            </div>
        `;
    } else if (shopActiveTab === 'frames') {
        container.innerHTML = Object.values(SHOP_FRAMES).map(fr => {
            const owned = shopState.ownedFrames.includes(fr.id);
            const equipped = shopState.equippedFrame === fr.id;
            const btnLabel = equipped ? 'Takılı' : (owned ? 'Kuşan' : `${fr.price} Elmas`);
            return `
                <div class="shop-card">
                    <div class="shop-card-left">
                        <div class="shop-item-icon frame-${fr.id}"><i class="fa-solid fa-award" style="color:${fr.color};"></i></div>
                        <div>
                            <div class="shop-item-title" style="color:#f1f5f9;">${fr.name}</div>
                            <div class="shop-item-desc">${fr.desc}</div>
                        </div>
                    </div>
                    <button type="button" class="shop-buy-btn ${equipped ? 'equipped' : ''}" onclick="buyOrEquipFrame('${fr.id}')">${btnLabel}</button>
                </div>
            `;
        }).join('');
    } else if (shopActiveTab === 'codplus') {
        container.innerHTML = Object.values(SHOP_CODPLUS_THEMES).map(th => {
            const owned = shopState.ownedCodPlusThemes.includes(th.id);
            const equipped = shopState.equippedCodPlusTheme === th.id;
            const btnLabel = equipped ? 'Seçili' : (owned ? 'Kullan' : `${th.price} Elmas`);
            return `
                <div class="shop-card">
                    <div class="shop-card-left">
                        <div class="shop-item-icon" style="border:1px solid ${th.accent}88;"><i class="fa-solid fa-robot" style="color:${th.accent};"></i></div>
                        <div>
                            <div class="shop-item-title" style="color:#f1f5f9;">${th.name}</div>
                            <div class="shop-item-desc">${th.desc}</div>
                        </div>
                    </div>
                    <button type="button" class="shop-buy-btn ${equipped ? 'equipped' : ''}" onclick="buyOrEquipCodPlusTheme('${th.id}')">${btnLabel}</button>
                </div>
            `;
        }).join('');
    } else if (shopActiveTab === 'buygems') {
        container.innerHTML = `
            <div style="font-size:11.5px; color:#94a3b8; margin-bottom:10px;">
                TL elmas paketleri test/demo ödeme simülasyonuyla çalışır; seçtiğin paket onayın ardından elmas bakiyene eklenir.
            </div>
            <div class="shop-pack-grid">
                ${SHOP_TL_PACKS.map(p => `
                    <div class="shop-pack-card">
                        ${p.tag ? `<span class="shop-pack-tag">${p.tag}</span>` : ''}
                        <div style="font-size:20px; color:#7dd3fc;"><i class="fa-regular fa-gem"></i></div>
                        <div style="font-size:13.5px; font-weight:600; color:#f1f5f9;">${p.name}</div>
                        <div style="font-size:12.5px; font-weight:500; color:#93c5fd;">${p.gems} ${p.bonus > 0 ? `+ ${p.bonus} Bonus` : ''} Elmas</div>
                        <button type="button" class="shop-buy-btn" style="width:100%; margin-top:4px;" onclick="openTlPackCheckout('${p.id}')">${p.priceTL}</button>
                    </div>
                `).join('')}
            </div>
        `;
    }
}

function openShopModal(initialTab = null) {
    syncHeartRegeneration();
    syncDailyStreak();
    updateCodPlusStats();
    const modal = document.getElementById("shop-modal");
    if (!modal) return;
    if (initialTab) shopActiveTab = initialTab;
    const toastEl = document.getElementById("shop-toast");
    if (toastEl) toastEl.style.display = "none";
    cancelTlPackCheckout();
    switchShopTab(shopActiveTab || 'boosts');
    modal.classList.remove("hidden");
}

function closeShopModal() {
    cancelTlPackCheckout();
    const modal = document.getElementById("shop-modal");
    if (modal) modal.classList.add("hidden");
}

// COD+ Maskotu ile Eğlenceli Etkileşim
const codplusQuotes = [
    "Harika gidiyorsun! Kod yazmak gerçek bir süper güçtür! 🦸‍♂️",
    "Bugün 1 ders tamamla ve serini alevlendir! 🔥",
    "Ben COD+! Takıldığında Dijital Kitaba göz atabilirsin 📖",
    "Kodun çalışmadığında pes etme, her hata seni daha iyi bir yazılımcı yapar! 💡",
    "HTML iskelet, CSS kıyafet, JavaScript ise ruh demektir! 🎨",
    "Seninle kod yazmayı çok seviyorum, sınırları aşmaya devam et! 🚀"
];
let codplusQuoteIndex = 0;

function interactWithCodPlus() {
    const speechEl = document.getElementById("codplus-speech");
    if(!speechEl) return;

    codplusQuoteIndex = (codplusQuoteIndex + 1) % codplusQuotes.length;
    speechEl.innerText = `"${codplusQuotes[codplusQuoteIndex]}"`;

    const banner = document.querySelector(".codplus-mascot-banner");
    if(banner) {
        banner.style.transform = "scale(1.04)";
        setTimeout(() => { banner.style.transform = ""; }, 200);
    }
}

function recordStudentWeakness(lesson, errorDetail) {
    if (!lesson) return;
    try {
        const langKey = getLanguageKey(selectedLang || (userProfile && userProfile.selectedLanguage) || 'html');
        const storeKey = "codplus_student_weaknesses";
        const raw = localStorage.getItem(storeKey);
        const map = raw ? JSON.parse(raw) : {};
        const key = `${langKey}:${lesson.id}`;
        const prev = map[key] || { lang: langKey, lesson_id: lesson.id, title: lesson.title || `Ders ${lesson.id}`, attempts: 0 };
        map[key] = {
            lang: langKey,
            lesson_id: lesson.id,
            title: lesson.title || prev.title,
            attempts: (prev.attempts || 0) + 1,
            last_error: String(errorDetail || 'Görev/Quiz hatası').slice(0, 240),
            updated_at: new Date().toISOString()
        };
        localStorage.setItem(storeKey, JSON.stringify(map));
    } catch (e) {}
}

function getStudentWeaknesses(langKey = null) {
    try {
        const raw = localStorage.getItem("codplus_student_weaknesses");
        if (!raw) return [];
        const map = JSON.parse(raw);
        let list = Object.values(map);
        if (langKey) {
            const norm = getLanguageKey(langKey);
            list = list.filter(item => item.lang === norm);
        }
        return list.sort((a, b) => (b.attempts || 0) - (a.attempts || 0)).slice(0, 10);
    } catch (e) {
        return [];
    }
}

function checkFailure(lesson) {
    const errDetail = (window.lastRunCodeState && window.lastRunCodeState.error) ? window.lastRunCodeState.error : 'Görev veya mini test hatası';
    recordStudentWeakness(lesson, errDetail);
    if (lesson.isMiniProject && currentLessonAttempts >= 2) {
        // Yalnızca aktif müfredatta gizli alıştırma dersi gerçekten varsa yönlendir
        let practiceId = 0;
        if (lesson.id === 10) practiceId = 101;
        if (lesson.id === 20) practiceId = 201;
        if (lesson.id === 30) practiceId = 301;

        const hasPracticeLessons = practiceId > 0 && Array.isArray(courseData) && courseData.some(l => l.id === practiceId);
        if (!hasPracticeLessons) return;

        alert("⚠️ Görünüşe göre bu projede biraz zorlandın. Hiç sorun değil! Konuları pekiştirmen için haritada sana özel 'Alıştırma Dersleri' kilidini açtım. Lütfen haritadan o dersleri tamamla.");
        
        // İlgili alıştırma derslerinin gizliliğini kaldır
        courseData.forEach(l => {
            if (l.id === practiceId || l.id === practiceId + 1) {
                l.isHidden = false;
            }
        });
        
        // Kullanıcıyı o alıştırmaya yönlendir
        unlockedLevel = practiceId;
        currentLessonAttempts = 0;
        
        renderRoadmap();
        switchView('map');
    }
}

document.getElementById('code-editor').addEventListener('input', runCode);

// --- DİJİTAL KİTAP (PDF / E-KİTAP OKUYUCU MANTIĞI) ---
const pdfMetaConfig = {
    html: {
        title: "HTML5 Kapsamlı El Kitabı",
        icon: '<i class="fa-brands fa-html5" style="color:#f97316;"></i>',
        color: '#f97316'
    },
    css: {
        title: "CSS3 & Modern Stil Mimarisi El Kitabı",
        icon: '<i class="fa-brands fa-css3-alt" style="color:#38bdf8;"></i>',
        color: '#38bdf8'
    },
    javascript: {
        title: "JavaScript (ES6+) Programlama El Kitabı",
        icon: '<i class="fa-brands fa-js" style="color:#facc15;"></i>',
        color: '#facc15'
    },
    python: {
        title: "Python 3 Backend & Sistem El Kitabı",
        icon: '<i class="fa-brands fa-python" style="color:#4ade80;"></i>',
        color: '#4ade80'
    },
    csharp: {
        title: "C# & .NET 9 Kurumsal Yazılım El Kitabı",
        icon: '<i class="fa-solid fa-code" style="color:#a855f7;"></i>',
        color: '#a855f7'
    },
    sql: {
        title: "SQL & İlişkisel Veritabanı Mimarisi El Kitabı",
        icon: '<i class="fa-solid fa-database" style="color:#0ea5e9;"></i>',
        color: '#0ea5e9'
    },
    cpp: {
        title: "C++ & Sistem Mimarisi El Kitabı",
        icon: '<i class="fa-solid fa-microchip" style="color:#00599c;"></i>',
        color: '#00599c'
    },
    editors: {
        title: "🛠️ Geliştirici Araçları & Editörler",
        icon: '<i class="fa-solid fa-laptop-code" style="color:#a78bfa;"></i>',
        color: '#a78bfa'
    }
};

function renderPdfBook(langKey = 'html', filterKeyword = "") {
    currentPdfLang = langKey;
    const pagesContainer = document.getElementById("pdf-book-pages");
    const docIcon = document.getElementById("pdf-doc-icon");
    const docTitle = document.getElementById("pdf-doc-title");
    const docBadge = document.getElementById("pdf-doc-badge");
    const searchCounter = document.getElementById("pdf-search-counter");
    
    if(!pagesContainer) return;

    const meta = pdfMetaConfig[langKey] || pdfMetaConfig.html;
    if(docIcon) docIcon.innerHTML = meta.icon;
    if(docTitle) docTitle.textContent = meta.title;

    const dataList = bookData[langKey] || [];
    if(docBadge) docBadge.textContent = `${dataList.length} Konu`;

    const keyword = filterKeyword.toLowerCase().trim();
    pagesContainer.innerHTML = "";

    let matchCount = 0;

    dataList.forEach((chapter, index) => {
        const fullText = (chapter.title + " " + chapter.desc + " " + chapter.content).toLowerCase();
        const isMatched = keyword === "" || fullText.includes(keyword);

        if(!isMatched) return;
        matchCount++;

        let chapterContent = chapter.content;

        // Arama kelimesi varsa sarı renkle vurgula
        if(keyword !== "") {
            const regex = new RegExp(`(${keyword})`, 'gi');
            chapterContent = chapterContent.replace(regex, '<mark class="pdf-highlight">$1</mark>');
        }

        const pageSection = document.createElement("section");
        pageSection.className = "pdf-page-section";
        pageSection.id = `section-${chapter.id}`;
        pageSection.style.cssText = `
            margin-bottom: 35px;
            padding-bottom: 25px;
            border-bottom: 1px dashed rgba(255, 255, 255, 0.1);
        `;

        let displayTitle = chapter.title;
        if(keyword !== "") {
            const regTitle = new RegExp(`(${keyword})`, 'gi');
            displayTitle = displayTitle.replace(regTitle, '<mark class="pdf-highlight">$1</mark>');
        }

        pageSection.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <div style="display:flex; align-items:center; gap:10px;">
                    <span style="background:${meta.color}; color:#0f172a; font-weight:800; font-size:12px; width:26px; height:26px; display:inline-flex; align-items:center; justify-content:center; border-radius:50%;">
                        ${index + 1}
                    </span>
                    <h2 style="font-size:20px; font-weight:700; color:#f8fafc; margin:0;">${displayTitle}</h2>
                </div>
                <span style="font-size:12px; color:var(--text-muted); font-family:monospace;">${chapter.id.toUpperCase()}</span>
            </div>
            <p style="font-size:14px; color:#94a3b8; margin-bottom:16px;">${chapter.desc}</p>
            <div>${chapterContent}</div>
        `;

        pagesContainer.appendChild(pageSection);
    });

    if(searchCounter) {
        if(keyword !== "") {
            searchCounter.style.display = "inline";
            searchCounter.textContent = `${matchCount} sonuç bulundu`;
            searchCounter.style.color = matchCount > 0 ? "#4ade80" : "#f87171";
        } else {
            searchCounter.style.display = "none";
        }
    }

    if(matchCount === 0 && keyword !== "") {
        pagesContainer.innerHTML = `
            <div style="padding:60px 20px; text-align:center; color:#f87171; border: 1px dashed rgba(248,113,113,0.3); border-radius:18px; margin-top:20px;">
                <i class="fa-solid fa-book-open-reader" style="font-size:36px; margin-bottom:12px; display:block;"></i>
                <h3 style="color:#f8fafc; margin-bottom:8px;">Sonuç Bulunamadı</h3>
                <p style="color:#94a3b8; font-size:14px;">"<b>${filterKeyword}</b>" terimi bu kitapta geçmiyor. Lütfen başka bir anahtar kelime deneyin.</p>
            </div>
        `;
    }
}

// PDF İçinde Arama Kutusu Dinleyicisi
function handlePdfSearch() {
    const input = document.getElementById("pdf-search-input");
    const val = input ? input.value : "";
    renderPdfBook(currentPdfLang, val);
}

// Büyütme / Tam Ekran (Fullscreen) Toggle
let pdfReaderPlaceholder = null;

function togglePdfFullscreen() {
    const frame = document.getElementById("pdf-reader-frame");
    const icon = document.getElementById("pdf-fullscreen-icon");
    const text = document.getElementById("pdf-fullscreen-text");
    if(!frame) return;

    const isFullscreen = frame.classList.toggle("fullscreen");
    if(isFullscreen) {
        if (!pdfReaderPlaceholder) {
            pdfReaderPlaceholder = document.createElement("div");
            pdfReaderPlaceholder.id = "pdf-reader-placeholder";
            pdfReaderPlaceholder.style.display = "none";
        }
        if (frame.parentNode) {
            frame.parentNode.insertBefore(pdfReaderPlaceholder, frame);
        }
        document.body.appendChild(frame);
        document.body.style.overflow = "hidden";
        if(icon) icon.className = "fa-solid fa-compress";
        if(text) text.textContent = "Küçült (ESC)";
    } else {
        if (pdfReaderPlaceholder && pdfReaderPlaceholder.parentNode) {
            pdfReaderPlaceholder.parentNode.insertBefore(frame, pdfReaderPlaceholder);
            pdfReaderPlaceholder.remove();
            pdfReaderPlaceholder = null;
        }
        document.body.style.overflow = "";
        if(icon) icon.className = "fa-solid fa-expand";
        if(text) text.textContent = "Büyüt";
    }
}

// ESC tuşuna basınca tam ekrandan çıkma
document.addEventListener("keydown", (e) => {
    if(e.key === "Escape") {
        const frame = document.getElementById("pdf-reader-frame");
        if(frame && frame.classList.contains("fullscreen")) {
            togglePdfFullscreen();
        }
    }
});

// --- KULLANICI PROFİLİ, EĞİTİM DÜZEYİ & OYUNLAŞTIRMA MANTIĞI ---
function createDefaultUserProfile() {
    return {
        username: "",
        name: "",
        email: "",
        educationLevel: "Üniversite",
        mentorLevel: "",
        department: "",
        domain: "frontend",
        languages: "",
        projects: "",
        bio: "",
        avatar: "🧑‍💻",
        role: "ogrenci",
        originalRole: "ogrenci",
        isMentorAccount: false,
        mustChangePassword: false,
        tempPassword: null,
        authProvider: "local",
        friends: [
            { name: "burak_coder", league: "Çırak Ligi", domain: "Frontend", xp: 100, avatar: "👨‍💻" },
            { name: "selin_dev", league: "Kalfa Ligi", domain: "Backend", xp: 150, avatar: "👩‍🔬" }
        ],
        xp: 100,
        gems: 50,
        streak: 1,
        level: "Çırak",
        isLoggedIn: false
    };
}

let userProfile = createDefaultUserProfile();

function initUserProfile() {
    const saved = localStorage.getItem("codplus_user_profile");
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            userProfile = { ...createDefaultUserProfile(), ...parsed };
        } catch (e) {
            console.error("Profil yüklenirken hata:", e);
        }
    }

    // Gerçek Veritabanı ile Otomatik Eşitleme (PostgreSQL users tablosu senkronizasyonu)
    if (userProfile && userProfile.email) {
        const dbUser = getUserByEmail(userProfile.email);
        if (dbUser) {
            userProfile = {
                ...createDefaultUserProfile(),
                ...dbUser,
                ...userProfile, // aktif oturum durumunu koru
                email: userProfile.email,
                username: dbUser.username || dbUser.name || userProfile.username,
                name: dbUser.name || dbUser.username || userProfile.name,
                role: userProfile.role || dbUser.role || 'ogrenci',
                originalRole: dbUser.originalRole || dbUser.role || 'danisman',
                isMentorAccount: !!(dbUser.role === 'danisman' || dbUser.originalRole === 'danisman' || dbUser.isMentorAccount),
                level: dbUser.level || userProfile.level,
                xp: (dbUser.xp !== undefined && dbUser.xp > 0) ? Math.max(dbUser.xp, userProfile.xp || 0) : userProfile.xp,
                gems: (dbUser.gems !== undefined && dbUser.gems > 0) ? Math.max(dbUser.gems, userProfile.gems || 0) : userProfile.gems,
                streak: (dbUser.streak !== undefined && dbUser.streak > 0) ? Math.max(dbUser.streak, userProfile.streak || 0) : userProfile.streak,
                educationLevel: dbUser.educationLevel || userProfile.educationLevel,
                mentorLevel: dbUser.mentorLevel || dbUser.educationLevel,
                department: dbUser.department || userProfile.department,
                domain: dbUser.domain || userProfile.domain,
                languages: dbUser.languages || userProfile.languages,
                projects: dbUser.projects || userProfile.projects,
                bio: dbUser.bio || userProfile.bio,
                avatar: dbUser.avatar || userProfile.avatar,
                isLoggedIn: true
            };
            if (userProfile.username && userProfile.username.toLowerCase().includes('szn.ozer')) {
                userProfile.username = dbUser.username || "Suzan";
                userProfile.name = dbUser.name || "Suzan";
            }
            saveUserProfileToStorage();
        }
    }

    userXp = userProfile.xp !== undefined ? userProfile.xp : userXp;
    userGems = userProfile.gems !== undefined ? userProfile.gems : userGems;
    userStreak = userProfile.streak !== undefined ? userProfile.streak : userStreak;
    userName = userProfile.username || userProfile.name || userName;
    loadHeartsState();
    loadShopState();
    if (userProfile.hearts !== undefined) userHearts = Math.max(0, Math.min(MAX_HEARTS, userProfile.hearts));
    if (userProfile.heartMistakeCount !== undefined) heartMistakeCount = Math.max(0, userProfile.heartMistakeCount);
    if (userProfile.nextHeartAt !== undefined) nextHeartAt = userProfile.nextHeartAt;
    if (userProfile.shopState) {
        shopState = { ...shopState, ...userProfile.shopState };
        saveShopState();
    }
    syncHeartRegeneration();
    syncDailyStreak();
    if (userProfile.selectedLanguage) {
        selectedLang = userProfile.selectedLanguage;
    }
    if (userProfile.unlockedLevel) {
        unlockedLevel = userProfile.unlockedLevel;
    }
    if (userProfile.selectedLanguage || (userProfile.unlockedLevel && userProfile.unlockedLevel > 0)) {
        userProfile.hasCompletedOnboarding = true;
    }

    updateUserLevel();
    updateCodPlusStats();
}

function updateUserLevel() {
    if (isMentorUser() || (userProfile && userProfile.role === 'danisman')) {
        userProfile.level = "Uzman";
        return;
    }
    if (userXp >= 3500) userProfile.level = "Uzman";
    else if (userXp >= 1500) userProfile.level = "Usta";
    else if (userXp >= 500) userProfile.level = "Kalfa";
    else userProfile.level = "Çırak";
}

function saveUserProfileToStorage() {
    if (!userProfile) return;
    userProfile.xp = userXp;
    userProfile.gems = userGems;
    userProfile.streak = userStreak;
    userProfile.hearts = userHearts;
    userProfile.heartMistakeCount = heartMistakeCount;
    userProfile.nextHeartAt = nextHeartAt;
    if (typeof shopState !== "undefined") userProfile.shopState = { ...shopState };
    userProfile.unlockedLevel = unlockedLevel;
    userProfile.selectedLanguage = selectedLang;
    if (selectedLang || (unlockedLevel && unlockedLevel > 0)) {
        userProfile.hasCompletedOnboarding = true;
    }
    // Dil bazlı ilerleme + proje yetkisi (kalıcı veritabanına da yazılır)
    userProfile.langProgress = getLangProgress();
    userProfile.projectUnlocked = getProjectEligibility().ok;
    updateUserLevel();
    if (userProfile.email) {
        const safeSessionProfile = { ...userProfile };
        delete safeSessionProfile.password;
        delete safeSessionProfile.pwd_hash;
        localStorage.setItem("codplus_user_profile", JSON.stringify(safeSessionProfile));
        saveUserToDb(userProfile.email, userProfile);
    }
}

function switchProfileTab(tabName) {
    const tabs = ['info', 'friends', 'mentor', 'settings'];
    tabs.forEach(t => {
        const panel = document.getElementById(`profile-tab-${t}`);
        const btn = document.getElementById(`ptab-btn-${t}`);
        if (panel) {
            panel.style.display = (t === tabName) ? 'block' : 'none';
        }
        if (btn) {
            if (t === tabName) btn.classList.add('active');
            else btn.classList.remove('active');
        }
    });

    if (tabName === 'mentor') {
        renderMentorProfileTab();
    }
}

function logoutUser() {
    if (!confirm("Oturumunuzu kapatıp giriş sayfasına dönmek istediğinize emin misiniz?")) {
        return;
    }
    userProfile = createDefaultUserProfile();
    userName = "";
    try {
        localStorage.removeItem("codplus_user_profile");
        localStorage.removeItem("codplus_active_view");
    } catch(e) {}

    closeProfileModal();

    const dash = document.getElementById("dashboard");
    const onb = document.getElementById("onboarding");
    const land = document.getElementById("landing");

    if (dash) dash.classList.add("hidden");
    if (onb) onb.classList.add("hidden");
    if (land) land.classList.remove("hidden");
    openShowcaseView();

    document.body.classList.remove("mentor-mode");
    applyRoleUI('ogrenci');
}

function renderMentorProfileTab() {
    const panel = document.getElementById("profile-tab-mentor");
    if (!panel) return;

    const isMentor = isMentorUser() || (userProfile.role === 'danisman');
    if (isMentor) {
        const mentorDisplayName = userProfile.username || userProfile.name || 'Danışman';
        const mentorEmailLow = (userProfile.email || '').toLowerCase();
        const myProjects = getProjects().filter(p =>
            p.advisor === mentorDisplayName ||
            (p.advisorEmail && mentorEmailLow && p.advisorEmail.toLowerCase() === mentorEmailLow) ||
            p.creator === mentorDisplayName
        );
        const allTasks = getTasks();
        const pendingReviewCount = allTasks.filter(t => t.status === 'review').length;

        let projectsHtml = "";
        if (myProjects.length === 0) {
            projectsHtml = `
                <div style="text-align:center; padding:24px 16px; background:#090d16; border-radius:14px; border:1px dashed var(--glass-border); color:#94a3b8; font-size:12.5px;">
                    <i class="fa-solid fa-folder-open" style="font-size:24px; color:#f59e0b; margin-bottom:8px; display:block;"></i>
                    Henüz oluşturduğunuz bir proje bulunmuyor. Hemen yeni bir ekip oluşturun!
                </div>
            `;
        } else {
            projectsHtml = myProjects.map(p => `
                <div style="background:#090d16; border:1px solid var(--glass-border); border-radius:14px; padding:12px 16px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <h4 style="margin:0 0 4px 0; font-size:14.5px; color:#f8fafc; font-weight:700;">${escapeHtml(p.title)}</h4>
                        <div style="font-size:11.5px; color:#94a3b8; display:flex; gap:12px;">
                            <span><i class="fa-solid fa-users" style="color:#38bdf8;"></i> ${(p.members || []).length} Ekip Üyesi</span>
                            <span><i class="fa-solid fa-tag" style="color:#a855f7;"></i> ${escapeHtml(p.category || 'Web & AI')}</span>
                        </div>
                    </div>
                    <button type="button" onclick="closeProfileModal(); openProjectTasks('${p.id}');" style="padding:7px 14px; font-size:12px; border-radius:10px; background:rgba(245,158,11,0.15); border:1px solid #f59e0b; color:#f59e0b; cursor:pointer; font-weight:600; display:flex; align-items:center; gap:5px;">
                        <i class="fa-solid fa-list-check"></i> Görevler
                    </button>
                </div>
            `).join("");
        }

        panel.innerHTML = `
            <div style="background:linear-gradient(135deg, rgba(245, 158, 11, 0.12), rgba(15, 23, 42, 0.8)); border:1px solid rgba(245, 158, 11, 0.3); border-radius:18px; padding:16px; margin-bottom:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                    <div>
                        <span style="font-size:11px; text-transform:uppercase; color:#f59e0b; font-weight:800; letter-spacing:0.8px;">
                            <i class="fa-solid fa-crown"></i> Kıdemli Danışman & Mimar Portalı
                        </span>
                        <h4 style="margin:4px 0 2px 0; color:#f8fafc; font-size:17px; font-weight:700;">${escapeHtml(mentorDisplayName)}</h4>
                        <p style="margin:0; color:#cbd5e1; font-size:12px;">Yönetilen Aktif Proje: <strong>${myProjects.length}</strong> | Danışman İtibarı: <strong>${userProfile.xp || userXp} XP</strong></p>
                    </div>
                    <span style="background:rgba(245, 158, 11, 0.2); color:#fbbf24; border:1px solid rgba(245, 158, 11, 0.4); font-size:11.5px; padding:4px 12px; border-radius:12px; font-weight:700; display:flex; align-items:center; gap:6px;">
                        <i class="fa-solid fa-code-compare"></i> ${pendingReviewCount} Kod İnceleme Bekliyor
                    </span>
                </div>
            </div>

            <div style="margin-bottom:16px;">
                <h5 style="margin:0 0 10px 0; color:#f8fafc; font-size:13.5px; display:flex; align-items:center; gap:8px;">
                    <i class="fa-solid fa-folder-tree" style="color:#38bdf8;"></i> Yönettiğiniz Aktif Ekipler & Projeler:
                </h5>
                ${projectsHtml}
            </div>

            <div style="display:flex; gap:10px;">
                <button type="button" class="btn-primary" onclick="closeProfileModal(); openCreateProjectModal();" style="flex:1; border-radius:14px; padding:11px; font-size:13px; background:linear-gradient(135deg, #f59e0b, #d97706); display:flex; justify-content:center; align-items:center; gap:6px;">
                    <i class="fa-solid fa-plus-circle"></i> Yeni Proje Başlat
                </button>
                <button type="button" onclick="closeProfileModal(); switchView('tasks');" style="flex:1; border-radius:14px; padding:11px; font-size:13px; background:rgba(56,189,248,0.15); border:1px solid #38bdf8; color:#38bdf8; cursor:pointer; font-weight:600; display:flex; justify-content:center; align-items:center; gap:6px;">
                    <i class="fa-solid fa-list-check"></i> Görev Panosuna Git
                </button>
            </div>
        `;
    }
}

function selectAvatar(emoji) {
    userProfile.avatar = emoji;
    const avatarDisplay = document.getElementById("modal-avatar-display");
    if (avatarDisplay) {
        avatarDisplay.innerText = emoji;
        if (typeof renderIosEmojisInNode === 'function') renderIosEmojisInNode(avatarDisplay);
    }
    const avatarBtns = document.querySelectorAll(".avatar-opt-btn");
    avatarBtns.forEach(btn => {
        const imgEl = btn.querySelector("img.ios-emoji");
        const btnEmoji = (btn.dataset && btn.dataset.emoji) || (imgEl ? imgEl.alt : btn.innerText);
        if (btnEmoji && btnEmoji.includes(emoji)) {
            btn.classList.add("active");
            btn.style.borderColor = "#38bdf8";
        } else {
            btn.classList.remove("active");
            btn.style.borderColor = "rgba(255,255,255,0.15)";
        }
    });
}

function renderProfileFriendsList() {
    const container = document.getElementById("profile-friends-list-container");
    const countEl = document.getElementById("friends-count");
    if (!container) return;
    
    if (countEl) countEl.innerText = userProfile.friends.length;
    container.innerHTML = "";

    if (!userProfile.friends || userProfile.friends.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:20px; color:#94a3b8; font-size:13px;">Henüz arkadaş eklemediniz. Yukarıdan bir akran ekleyip düelloya davet edebilirsiniz!</div>`;
        return;
    }

    const isMentor = (userProfile && userProfile.role === 'danisman');
    userProfile.friends.forEach((fr) => {
        const card = document.createElement("div");
        card.style.cssText = "display:flex; justify-content:space-between; align-items:center; background:#090d16; border:1px solid rgba(255,255,255,0.08); padding:12px 14px; border-radius:14px;";
        card.innerHTML = `
            <div style="display:flex; align-items:center; gap:12px;">
                <div style="font-size:24px;">${fr.avatar || '👨‍💻'}</div>
                <div>
                    <h4 style="margin:0; font-size:14px; color:#f8fafc;">${fr.name}</h4>
                    <span style="font-size:11px; color:#94a3b8;">${fr.league || 'Çırak Ligi'} • ${fr.domain || 'Frontend'} • ${fr.xp || 100} XP</span>
                </div>
            </div>
            ${isMentor ? '' : `<button type="button" class="nav-student-only" onclick="challengeFriend('${fr.name}')" style="padding:6px 12px; font-size:12px; border-radius:8px; background:#0284c7; border:none; color:#fff; cursor:pointer; font-weight:bold;">
                <i class="fa-solid fa-bolt"></i> Düello Et
            </button>`}
        `;
        container.appendChild(card);
    });
}

function challengeFriend(friendName) {
    closeProfileModal();
    openDuelModal();
    const sel = document.getElementById("duel-opponent-select");
    if (sel) {
        let optExists = false;
        for (let i = 0; i < sel.options.length; i++) {
            if (sel.options[i].value === friendName) {
                sel.selectedIndex = i;
                optExists = true;
                break;
            }
        }
        if (!optExists) {
            const opt = document.createElement("option");
            opt.value = friendName;
            opt.text = `${friendName} (Arkadaşın - Çevrimiçi)`;
            sel.add(opt, 0);
            sel.selectedIndex = 0;
        }
    }
}

function handleAddFriend() {
    const input = document.getElementById("add-friend-input");
    if (!input) return;
    const name = input.value.trim();
    if (!name) {
        alert("Lütfen eklemek istediğiniz arkadaşınızın kullanıcı adını yazın!");
        return;
    }
    if (name.toLowerCase() === userProfile.username.toLowerCase()) {
        alert("Kendinizi arkadaş olarak ekleyemezsiniz!");
        return;
    }
    const already = userProfile.friends.some(f => f.name.toLowerCase() === name.toLowerCase());
    if (already) {
        alert(`${name} zaten arkadaş listenizde ekli!`);
        return;
    }
    const avatars = ["👨‍💻", "👩‍💻", "🧑‍💻", "🐱", "🤖", "🥷"];
    const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];
    const domains = ["Frontend", "Backend", "Fullstack", "Siber Güvenlik", "Yapay Zekâ"];
    const randomDomain = domains[Math.floor(Math.random() * domains.length)];

    userProfile.friends.push({
        name: name,
        league: "Çırak Ligi",
        domain: randomDomain,
        xp: 120,
        avatar: randomAvatar
    });

    saveUserProfileToStorage();
    renderProfileFriendsList();
    input.value = "";
    alert(`🎉 @${name} başarıyla arkadaş listenize eklendi! Şimdi onunla 1v1 düelloya girebilirsiniz.`);
}

function openProfileModal() {
    const modal = document.getElementById("profile-modal");
    if (!modal) return;

    // Gerçek Veritabanı ile Son Durum Doğrulaması (Reconciliation)
    if (userProfile && userProfile.email) {
        const dbUser = getUserByEmail(userProfile.email);
        if (dbUser) {
            if (dbUser.username && (!userProfile.username || userProfile.username.toLowerCase().includes('szn.ozer'))) {
                userProfile.username = dbUser.username;
                userProfile.name = dbUser.name;
            }
            if (dbUser.department && !userProfile.department) userProfile.department = dbUser.department;
            if (dbUser.bio && !userProfile.bio) userProfile.bio = dbUser.bio;
            if (dbUser.languages && !userProfile.languages) userProfile.languages = dbUser.languages;
            if (dbUser.projects && !userProfile.projects) userProfile.projects = dbUser.projects;
            if (dbUser.educationLevel && !userProfile.educationLevel) userProfile.educationLevel = dbUser.educationLevel;
            if (dbUser.mentorLevel && !userProfile.mentorLevel) userProfile.mentorLevel = dbUser.mentorLevel;
            if (dbUser.xp && (!userProfile.xp || userProfile.xp < dbUser.xp)) {
                userProfile.xp = dbUser.xp;
                userXp = dbUser.xp;
            }
            if (dbUser.gems && (!userProfile.gems || userProfile.gems < dbUser.gems)) {
                userProfile.gems = dbUser.gems;
                userGems = dbUser.gems;
            }
            if (dbUser.role === 'danisman' || dbUser.originalRole === 'danisman' || dbUser.isMentorAccount) {
                if (!userProfile.role) userProfile.role = 'danisman';
                userProfile.originalRole = 'danisman';
                userProfile.isMentorAccount = true;
                userProfile.level = 'Uzman';
            }
        }
    }

    const isMentor = isMentorUser();
    const isCurrentlyMentorMode = (userProfile.role === 'danisman');
    const displayName = userProfile.username || userProfile.name || (isMentor ? "Danışman" : "Kullanıcı");
    const displayEmail = userProfile.email || "";
    
    if (document.getElementById("profile-username")) document.getElementById("profile-username").value = displayName;
    if (document.getElementById("profile-email")) document.getElementById("profile-email").value = displayEmail;
    if (document.getElementById("profile-department")) document.getElementById("profile-department").value = userProfile.department || "";
    if (document.getElementById("profile-domain")) document.getElementById("profile-domain").value = userProfile.domain || "frontend";
    if (document.getElementById("profile-languages")) document.getElementById("profile-languages").value = userProfile.languages || "";
    if (document.getElementById("profile-projects")) document.getElementById("profile-projects").value = userProfile.projects || "";
    if (document.getElementById("profile-bio")) document.getElementById("profile-bio").value = userProfile.bio || "";
    
    // Avatar + Çerçeve & Unvan
    const avatarDisplay = document.getElementById("modal-avatar-display");
    if (avatarDisplay) {
        avatarDisplay.innerText = userProfile.avatar || (isMentor ? "👨‍🏫" : "🧑‍🚀");
        avatarDisplay.classList.remove("frame-siber_mimar", "frame-altin_usta", "frame-galaksi_lideri");
        if (typeof shopState !== "undefined" && shopState.equippedFrame) {
            avatarDisplay.classList.add(`frame-${shopState.equippedFrame}`);
        }
    }
    selectAvatar(userProfile.avatar || (isMentor ? "👨‍🏫" : "🧑‍🚀"));

    // Profil İsim & Unvan Rozeti
    if (document.getElementById("modal-profile-name")) {
        document.getElementById("modal-profile-name").innerText = displayName;
    }
    const titleBadgeEl = document.getElementById("modal-profile-title-badge");
    if (titleBadgeEl) {
        const eqFrame = (typeof shopState !== "undefined" && shopState.equippedFrame) ? SHOP_FRAMES[shopState.equippedFrame] : null;
        if (eqFrame) {
            titleBadgeEl.style.display = "inline-flex";
            titleBadgeEl.style.background = `${eqFrame.color}22`;
            titleBadgeEl.style.color = eqFrame.color;
            titleBadgeEl.style.border = `1px solid ${eqFrame.color}66`;
            titleBadgeEl.innerText = `${eqFrame.icon} ${eqFrame.name}`;
        } else {
            titleBadgeEl.style.display = "none";
        }
    }

    // Rol Rozeti ve Stili
    const roleBadge = document.getElementById("modal-profile-role-badge");
    const roleToggleText = document.getElementById("modal-role-toggle-text");
    const leagueBadge = document.getElementById("modal-profile-badge");
    const gemsContainer = document.getElementById("modal-gems-container");
    const xpVal = document.getElementById("modal-xp-val");

    if (roleBadge) {
        if (isCurrentlyMentorMode) {
            roleBadge.innerText = "Danışman & Mentör";
            roleBadge.style.background = "linear-gradient(135deg, rgba(245, 158, 11, 0.25), rgba(217, 119, 6, 0.35))";
            roleBadge.style.color = "#fbbf24";
            roleBadge.style.border = "1px solid #f59e0b";
        } else if (isMentor) {
            roleBadge.innerText = "Öğrenci Önizleme";
            roleBadge.style.background = "rgba(168,85,247,0.2)";
            roleBadge.style.color = "#e9d5ff";
            roleBadge.style.border = "1px solid #a855f7";
        } else {
            roleBadge.innerText = "Öğrenci";
            roleBadge.style.background = "rgba(56,189,248,0.15)";
            roleBadge.style.color = "#38bdf8";
            roleBadge.style.border = "1px solid rgba(56,189,248,0.3)";
        }
    }

    const roleToggleBtn = document.getElementById("modal-role-toggle-btn");
    if (roleToggleBtn) {
        if (isMentor) {
            roleToggleBtn.style.display = "inline-flex";
            if (roleToggleText) roleToggleText.innerText = isCurrentlyMentorMode ? "Öğrenci Görünümüne Geç" : "Danışman Paneline Dön";
        } else {
            roleToggleBtn.style.display = "none";
        }
    }

    if (leagueBadge) {
        if (isMentor) {
            leagueBadge.innerText = `${userProfile.level || 'Uzman'} Seviyesi`;
            leagueBadge.style.background = "#f59e0b";
        } else {
            leagueBadge.innerText = `${userProfile.level || 'Çırak'} Ligi`;
            leagueBadge.style.background = "#0284c7";
        }
    }

    if (xpVal) xpVal.innerText = (userProfile.xp !== undefined && userProfile.xp > 0) ? userProfile.xp : (userXp || 350);

    if (isMentor) {
        if (gemsContainer) {
            const myProjs = getProjects().filter(p => p.creator === displayName);
            gemsContainer.innerHTML = `<span style="color:#f59e0b; font-weight:700;"><i class="fa-solid fa-diagram-project"></i> ${myProjs.length} Proje</span>`;
        }
    } else {
        if (gemsContainer) {
            gemsContainer.innerHTML = `💎 <span id="modal-gems-val">${(userProfile.gems !== undefined && userProfile.gems > 0) ? userProfile.gems : (userGems || 120)}</span>`;
        }
    }

    // Dinamik Alan Etiketleri (Danışman vs Öğrenci)
    const lblEdu = document.getElementById("lbl-profile-education");
    const selEdu = document.getElementById("profile-education");
    const lblDept = document.getElementById("lbl-profile-department");
    const inpDept = document.getElementById("profile-department");
    const lblDom = document.getElementById("lbl-profile-domain");
    const lblLangs = document.getElementById("lbl-profile-languages");
    const inpLangs = document.getElementById("profile-languages");
    const lblProjs = document.getElementById("lbl-profile-projects");
    const inpProjs = document.getElementById("profile-projects");
    const lblBio = document.getElementById("lbl-profile-bio");
    const inpBio = document.getElementById("profile-bio");
    const ptabMentorBtn = document.getElementById("ptab-btn-mentor");

    if (isMentor) {
        if (lblEdu) lblEdu.innerText = "Mentörlük / Kıdem Seviyesi:";
        if (selEdu) {
            selEdu.innerHTML = `
                <option value="Ön Lisans">Ön Lisans</option>
                <option value="Lisans" selected>Lisans</option>
                <option value="Yüksek Lisans">Yüksek Lisans</option>
                <option value="Doktora">Doktora</option>
                <option value="Akademisyen / Eğitmen">Akademisyen / Eğitmen</option>
                <option value="Kıdemli Yazılım Geliştirici (Senior Dev)">Kıdemli Yazılım Geliştirici (Senior Dev)</option>
                <option value="Kıdemli Takım Lideri (Lead / Tech Lead)">Kıdemli Takım Lideri (Lead / Tech Lead)</option>
                <option value="Yazılım Mimarı (Software Architect)">Yazılım Mimarı (Software Architect)</option>
                <option value="Çözüm Danışmanı (Solution Consultant)">Çözüm Danışmanı (Solution Consultant)</option>
            `;
            const savedMentorLevel = userProfile.mentorLevel || userProfile.educationLevel || "Lisans";
            const hasMentorOpt = Array.from(selEdu.options).some(opt => opt.value === savedMentorLevel);
            if (hasMentorOpt) {
                selEdu.value = savedMentorLevel;
            } else if (savedMentorLevel === "Yüksek Lisans / Doktora") {
                selEdu.value = "Yüksek Lisans";
            } else {
                selEdu.value = "Lisans";
            }
        }
        if (lblDept) lblDept.innerText = "Çalıştığı Kurum / Şirket / Pozisyon:";
        if (inpDept) inpDept.placeholder = "Örn: Trendyol - Senior Architect / Freelance Danışman";

        if (lblDom) lblDom.innerText = "Danışmanlık & Uzmanlık Alanı:";

        if (lblLangs) lblLangs.innerText = "Rehberlik Edilen Teknolojiler & Diller:";
        if (inpLangs) inpLangs.placeholder = "Örn: C#, Python, SQL, React, Node.js, Docker, AWS";

        if (lblProjs) lblProjs.innerText = "Yönetilen / Danışmanlık Verilen Projeler:";
        if (inpProjs) inpProjs.placeholder = "Örn: TÜBİTAK 2242 Sokratik Öğrenme, E-Ticaret Mikroservis Mimarisi";

        if (lblBio) lblBio.innerText = "Danışman Vizyonu & Mentörlük İlkeleri:";
        if (inpBio) inpBio.placeholder = "Ekip üyelerine rehberlik ederken benimsediğiniz mimari ve pedagojik ilkeler...";

        if (ptabMentorBtn) ptabMentorBtn.innerHTML = `<i class="fa-solid fa-briefcase"></i> Yönettiğim Projeler & Ekipler`;
    } else {
        if (lblEdu) lblEdu.innerText = "Eğitim Düzeyi:";
        if (selEdu) {
            selEdu.innerHTML = `
                <option value="İlköğretim / Ortaokul">İlköğretim / Ortaokul</option>
                <option value="Lise">Lise</option>
                <option value="Ön Lisans">Ön Lisans</option>
                <option value="Lisans" selected>Lisans (Üniversite)</option>
                <option value="Yüksek Lisans">Yüksek Lisans</option>
                <option value="Doktora">Doktora</option>
                <option value="Mezun / Sektör Profesyoneli">Mezun / Sektör Profesyoneli</option>
            `;
            const savedEduLevel = userProfile.educationLevel || "Lisans";
            const hasEduOpt = Array.from(selEdu.options).some(opt => opt.value === savedEduLevel);
            if (hasEduOpt) {
                selEdu.value = savedEduLevel;
            } else if (savedEduLevel === "Üniversite") {
                selEdu.value = "Lisans";
            } else if (savedEduLevel === "Yüksek Lisans / Doktora") {
                selEdu.value = "Yüksek Lisans";
            } else {
                selEdu.value = "Lisans";
            }
        }
        if (lblDept) lblDept.innerText = "Okuduğu Bölüm / Alan:";
        if (inpDept) inpDept.placeholder = "Örn: Bilgisayar Mühendisliği";

        if (lblDom) lblDom.innerText = "Uzmanlık / İlgi Alanı:";

        if (lblLangs) lblLangs.innerText = "Bildiği / Hedef Diller:";
        if (inpLangs) inpLangs.placeholder = "Örn: HTML, CSS, JavaScript, Python";

        if (lblProjs) lblProjs.innerText = "Katıldığı Projeler (TÜBİTAK, Teknofest, Üniversite vb.):";
        if (inpProjs) inpProjs.placeholder = "Örn: TÜBİTAK 2242 Sokratik Öğrenme, Teknofest Sağlıkta AI";

        if (lblBio) lblBio.innerText = "Hakkımda (Biyografi):";
        if (inpBio) inpBio.placeholder = "Kendinden, hedeflerinden ve yazılım tutkundan kısaca bahset...";

        if (ptabMentorBtn) ptabMentorBtn.innerHTML = `🎓 Mentör & Projeler`;
    }

    renderProfileFriendsList();
    switchProfileTab('info');
    modal.classList.remove("hidden");
}

function toggleUserRoleFromModal() {
    closeProfileModal();
    toggleMentorStudentView();
}

function closeProfileModal() {
    const modal = document.getElementById("profile-modal");
    if (modal) modal.classList.add("hidden");
}

function saveUserProfile(e) {
    if (e) e.preventDefault();
    const isMentor = (userProfile.role === 'danisman');

    const u = document.getElementById("profile-username") ? document.getElementById("profile-username").value.trim() : "";
    const em = document.getElementById("profile-email") ? document.getElementById("profile-email").value.trim() : "";
    const edu = document.getElementById("profile-education") ? document.getElementById("profile-education").value : "Lisans";
    const dept = document.getElementById("profile-department") ? document.getElementById("profile-department").value.trim() : "";
    const dom = document.getElementById("profile-domain") ? document.getElementById("profile-domain").value : "frontend";
    const langs = document.getElementById("profile-languages") ? document.getElementById("profile-languages").value.trim() : "";
    const projs = document.getElementById("profile-projects") ? document.getElementById("profile-projects").value.trim() : "";
    const bio = document.getElementById("profile-bio") ? document.getElementById("profile-bio").value.trim() : "";

    if (u) {
        userProfile.username = u;
        userProfile.name = u;
        userName = u;
    }
    if (em) userProfile.email = em;
    if (isMentor) {
        userProfile.mentorLevel = edu;
    } else {
        userProfile.educationLevel = edu;
    }
    userProfile.department = dept;
    userProfile.domain = dom;
    userProfile.languages = langs;
    userProfile.projects = projs;
    userProfile.bio = bio;

    saveUserProfileToStorage();
    if (userProfile.email) {
        saveUserToDb(userProfile.email, userProfile);
    }
    if (document.getElementById("modal-profile-name")) {
        document.getElementById("modal-profile-name").innerText = userProfile.username || userProfile.name || (isMentor ? "Danışman" : "Kullanıcı");
    }
    closeProfileModal();
    alert(`🎉 ${isMentor ? 'Danışman' : 'Öğrenci'} profil bilgileriniz, uzmanlık alanınız ve biyografiniz başarıyla güncellendi!`);
}

// --- ŞİFREMİ UNUTTUM & ZORUNLU İLK ŞİFRE DEĞİŞTİRME MANTIĞI ---
function openForgotPasswordModal() {
    const modal = document.getElementById("forgot-password-modal");
    if (modal) {
        const sBox = document.getElementById("forgot-success-box");
        if (sBox) sBox.style.display = "none";
        
        // Kullanıcı oturumdaysa kayıtlı e-postasını otomatik yerleştir
        const emailInput = document.getElementById("forgot-email");
        if (emailInput && userProfile && userProfile.email) {
            emailInput.value = userProfile.email;
        }
        
        modal.classList.remove("hidden");
    }
}

function closeForgotPasswordModal() {
    const modal = document.getElementById("forgot-password-modal");
    if (modal) modal.classList.add("hidden");
}

function handleForgotPassword(e) {
    if (e) e.preventDefault();
    const emailInput = document.getElementById("forgot-email");
    const email = emailInput ? emailInput.value.trim() : "";
    if (!email) {
        alert("Lütfen e-posta adresinizi girin!");
        return;
    }

    const randomCode = Math.floor(100000 + Math.random() * 900000);
    const tempPassword = `COD-${randomCode}`;
    
    userProfile.tempPassword = tempPassword;
    userProfile.mustChangePassword = true;
    userProfile.email = email;
    saveUserProfileToStorage();

    const sBox = document.getElementById("forgot-success-box");
    if (sBox) {
        sBox.innerHTML = `
            <strong>✉️ E-posta Başarıyla Gönderildi!</strong><br>
            Tek kullanımlık geçici giriş şifreniz:<br>
            <span style="font-size:16px; font-weight:bold; color:#facc15; letter-spacing:1px; display:inline-block; margin-top:4px;">${tempPassword}</span><br>
            <small style="color:#94a3b8;">Not: Bu şifre ile giriş yaptığınızda sistem güvenliğiniz için hemen yeni kalıcı şifre belirlemenizi isteyecektir.</small>
        `;
        sBox.style.display = "block";
    }

    const loginPass = document.getElementById("login-pass");
    if (loginPass) loginPass.value = tempPassword;
}

function handleForcePasswordChange(e) {
    if (e) e.preventDefault();
    const p1 = document.getElementById("new-force-pass").value;
    const p2 = document.getElementById("new-force-pass-confirm").value;

    if (p1.length < 6) {
        alert("Şifreniz en az 6 karakter olmalıdır!");
        return;
    }
    if (p1 !== p2) {
        alert("Şifreler uyuşmuyor! Lütfen kontrol ediniz.");
        return;
    }

    userProfile.mustChangePassword = false;
    userProfile.tempPassword = null;
    saveUserProfileToStorage();

    const forceModal = document.getElementById("force-password-change-modal");
    if (forceModal) forceModal.classList.add("hidden");

    alert("🎉 Kalıcı şifreniz başarıyla güncellendi! Uygulamaya giriş yapıyorsunuz...");
    startApp();
}

// --- DİL KEŞİF VE YÖNLENDİRME REHBERİ (ORIENTATION GUIDE) ---
function openOrientationGuide() {
    const modal = document.getElementById("orientation-guide-modal");
    if (modal) {
        const overview = document.getElementById("guide-overview-view");
        const langPicker = document.getElementById("guide-lang-selection-view");
        if (overview) overview.style.display = "block";
        if (langPicker) langPicker.style.display = "none";
        modal.classList.remove("hidden");
    }
}

function closeOrientationGuide() {
    const modal = document.getElementById("orientation-guide-modal");
    if (modal) modal.classList.add("hidden");
}

function proceedToLanguageSelection() {
    closeOrientationGuide();
    goToDirectLanguageSelect();
}

function backToOrientationGuide() {
    const overview = document.getElementById("guide-overview-view");
    const langPicker = document.getElementById("guide-lang-selection-view");
    if (overview) overview.style.display = "block";
    if (langPicker) langPicker.style.display = "none";
}

function chooseStartingLanguage(lang) {
    closeOrientationGuide();
    onLanguageSelected(lang);
}

// --- 1v1 AKRAN DÜELLOSU (PEER DUEL) MOTORU ---
let duelState = {
    lang: 'html',
    tier: 'baslangic',
    opponent: 'burak_coder',
    questions: [],
    currentIndex: 0,
    userScore: 0,
    oppScore: 0,
    timer: 15,
    timerInterval: null
};

function getUserDuelLevelForLang(langKey) {
    const activeKey = (typeof getLanguageKey === 'function')
        ? getLanguageKey((typeof selectedLang !== 'undefined' && selectedLang) || (typeof userProfile !== 'undefined' && userProfile && userProfile.selectedLanguage) || 'html')
        : 'html';
    if (langKey === activeKey) {
        return Math.max(1, Number(typeof unlockedLevel !== 'undefined' ? unlockedLevel : (userProfile && userProfile.unlockedLevel) || 1));
    }
    if (typeof userProfile !== 'undefined' && userProfile && userProfile.langProgress && userProfile.langProgress[langKey]) {
        return Math.max(1, Number(userProfile.langProgress[langKey]));
    }
    return 1;
}

function openDuelModal() {
    const modal = document.getElementById("duel-modal");
    if (!modal) return;
    const titleEl = document.getElementById("duel-match-title");
    if (titleEl) titleEl.innerText = "1v1 Akran Düellosu";
    const activeKey = (typeof getLanguageKey === 'function')
        ? getLanguageKey((typeof selectedLang !== 'undefined' && selectedLang) || (typeof userProfile !== 'undefined' && userProfile && userProfile.selectedLanguage) || 'html')
        : 'html';
    selectDuelLang(activeKey);
    document.getElementById("duel-setup-view").style.display = "block";
    document.getElementById("duel-arena-view").style.display = "none";
    document.getElementById("duel-result-view").style.display = "none";
    modal.classList.remove("hidden");
}

function closeDuelModal() {
    if (duelState.timerInterval) clearInterval(duelState.timerInterval);
    const modal = document.getElementById("duel-modal");
    if (modal) modal.classList.add("hidden");
}

function selectDuelLang(langKey) {
    duelState.lang = langKey;
    document.querySelectorAll(".duel-lang-btn").forEach(btn => {
        if (btn.getAttribute("data-lang") === langKey) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });
}

function startDuel() {
    const oppSelect = document.getElementById("duel-opponent-select");
    duelState.opponent = oppSelect ? oppSelect.value : 'burak_coder';

    const totalInLang = (typeof courseDataByLang !== 'undefined' && courseDataByLang[duelState.lang])
        ? courseDataByLang[duelState.lang].length
        : 50;
    const duelUserLevel = getUserDuelLevelForLang(duelState.lang);
    const ratio = duelUserLevel / Math.max(totalInLang, 1);
    duelState.tier = (duelUserLevel <= 10 || ratio <= 0.25) ? 'baslangic' : ((duelUserLevel <= 25 || ratio <= 0.60) ? 'orta' : 'ileri');
    const tierLabel = duelState.tier === 'baslangic' ? 'Başlangıç' : (duelState.tier === 'orta' ? 'Orta' : 'İleri');

    // Seçilen dile ve kullanıcının mevcut seviyesine uygun 5 şıklı soru getir
    if (typeof getDuelQuestionsForLanguage === 'function') {
        duelState.questions = getDuelQuestionsForLanguage(duelState.lang, 5, duelUserLevel, totalInLang);
    } else if (typeof quizBank !== 'undefined' && quizBank[duelState.lang]) {
        const pool = [...quizBank[duelState.lang]].sort(() => 0.5 - Math.random());
        duelState.questions = pool.slice(0, 5);
    } else {
        alert("Soru bankası yüklenemedi!");
        return;
    }

    if (duelState.questions.length === 0) {
        alert("Seçilen dilde soru havuzu bulunamadı!");
        return;
    }

    duelState.currentIndex = 0;
    duelState.userScore = 0;
    duelState.oppScore = 0;

    document.getElementById("duel-setup-view").style.display = "none";
    document.getElementById("duel-arena-view").style.display = "block";
    document.getElementById("duel-result-view").style.display = "none";
    document.getElementById("duel-active-lang").innerText = `${duelState.lang.toUpperCase()} · ${tierLabel} (Seviye ${duelUserLevel})`;

    renderDuelQuestion(0);
}

function renderDuelQuestion(index) {
    if (index >= duelState.questions.length) {
        finishDuel();
        return;
    }

    duelState.currentIndex = index;
    const q = duelState.questions[index];

    document.getElementById("duel-q-counter").innerText = `Soru ${index + 1} / ${duelState.questions.length}`;
    document.getElementById("duel-user-score").innerText = duelState.userScore;
    document.getElementById("duel-opp-score").innerText = duelState.oppScore;
    document.getElementById("duel-question-text").innerText = q.question;

    const container = document.getElementById("duel-options-container");
    container.innerHTML = "";

    const letters = ["A", "B", "C", "D"];
    q.options.forEach((optText, optIdx) => {
        const btn = document.createElement("button");
        btn.className = "duel-opt-btn";
        btn.innerHTML = `<strong style="color:#38bdf8;">${letters[optIdx]})</strong> <span>${escapeHtml(optText)}</span>`;
        btn.onclick = () => handleDuelAnswer(optIdx, q.correctIndex);
        container.appendChild(btn);
    });

    if (duelState.timerInterval) clearInterval(duelState.timerInterval);
    duelState.timer = 15;
    document.getElementById("duel-timer").innerText = duelState.timer;

    duelState.timerInterval = setInterval(() => {
        duelState.timer--;
        const tEl = document.getElementById("duel-timer");
        if (tEl) tEl.innerText = duelState.timer;
        if (duelState.timer <= 0) {
            clearInterval(duelState.timerInterval);
            handleDuelAnswer(-1, q.correctIndex);
        }
    }, 1000);
}

function handleDuelAnswer(selectedIdx, correctIdx) {
    if (duelState.timerInterval) clearInterval(duelState.timerInterval);

    const btns = document.querySelectorAll(".duel-opt-btn");
    btns.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === correctIdx) {
            btn.classList.add("correct");
        } else if (idx === selectedIdx) {
            btn.classList.add("wrong");
        }
    });

    if (selectedIdx === correctIdx) {
        duelState.userScore++;
    }

    // Rakip (Akran) Simülasyonu: Kullanıcının seviyesine dengeli başarı oranı
    const oppAccuracy = duelState.tier === 'baslangic' ? 0.55 : (duelState.tier === 'orta' ? 0.70 : 0.80);
    const oppIsCorrect = Math.random() < oppAccuracy;
    if (oppIsCorrect) {
        duelState.oppScore++;
    }

    document.getElementById("duel-user-score").innerText = duelState.userScore;
    document.getElementById("duel-opp-score").innerText = duelState.oppScore;

    setTimeout(() => {
        renderDuelQuestion(duelState.currentIndex + 1);
    }, 1200);
}

function finishDuel() {
    document.getElementById("duel-arena-view").style.display = "none";
    const resultView = document.getElementById("duel-result-view");
    resultView.style.display = "block";

    const isWin = duelState.userScore > duelState.oppScore;
    const isDraw = duelState.userScore === duelState.oppScore;

    const titleEl = document.getElementById("duel-result-title");
    const descEl = document.getElementById("duel-result-desc");
    const iconEl = document.getElementById("duel-result-icon");
    const rewardsRow = document.getElementById("duel-rewards-row");

    const xpMult = (typeof isXpBoostActive === 'function' && isXpBoostActive()) ? 2 : 1;
    if (isWin) {
        const winXp = 50 * xpMult;
        iconEl.innerText = "🏆";
        titleEl.innerText = "Tebrikler! Düelloyu Kazandın!";
        descEl.innerHTML = `Skor: <strong>${duelState.userScore} - ${duelState.oppScore}</strong><br>Akranını ${duelState.lang.toUpperCase()} düellosunda geçtin!`;
        rewardsRow.innerHTML = `<div class="codplus-reward-pill"><span class="rew-icon">⭐</span> +${winXp} XP${xpMult > 1 ? ' (2x!)' : ''}</div><div class="codplus-reward-pill"><span class="rew-icon">💎</span> +15 Elmas</div>`;
        rewardsRow.style.display = "flex";
        userXp += winXp;
        userGems += 15;
    } else if (isDraw) {
        const drawXp = 20 * xpMult;
        iconEl.innerText = "🤝";
        titleEl.innerText = "Nefes Kesen Beraberlik!";
        descEl.innerHTML = `Skor: <strong>${duelState.userScore} - ${duelState.oppScore}</strong><br>İki taraf da eşit başarı gösterdi.`;
        rewardsRow.innerHTML = `<div class="codplus-reward-pill"><span class="rew-icon">⭐</span> +${drawXp} XP${xpMult > 1 ? ' (2x!)' : ''}</div><div class="codplus-reward-pill"><span class="rew-icon">💎</span> +5 Elmas</div>`;
        rewardsRow.style.display = "flex";
        userXp += drawXp;
        userGems += 5;
    } else {
        iconEl.innerText = "💪";
        titleEl.innerText = "Güzel Mücadele!";
        descEl.innerHTML = `Skor: <strong>${duelState.userScore} - ${duelState.oppScore}</strong><br>Bu sefer rakip öne geçti. Biraz daha pratik yapıp tekrar dene!`;
        rewardsRow.style.display = "none";
        userXp += 10 * xpMult;
    }
    if (typeof markDailyStreakProgress === 'function') markDailyStreakProgress();

    saveUserProfileToStorage();
    updateCodPlusStats();
}

// ============================================================
// PROJE VE EKİP YÖNETİM MODÜLÜ (MENTÖRLER & GELİŞTİRİCİLER)
// ============================================================

const defaultProjects = [
    {
        id: "p1",
        title: "Fintech Akıllı Cüzdan & Harcama Analitiği",
        creator: "Zeynep Kaya",
        creatorRole: "Kıdemli Danışman",
        desc: "Mikroservis mimarisinde çalışan, kullanıcı harcamalarını yapay zeka ile kategorize eden ve güvenli bakiye transferi sağlayan kapsamlı finansal teknoloji uygulaması.",
        tech: ["React", "Python", "SQL", "Docker"],
        lookingFor: ["Frontend Geliştirici", "Veritabanı Mimarı"],
        manager: "Deniz Kaya",
        advisor: "Zeynep Kaya",
        advisorStatus: "active",
        isCorporate: true,
        inviteCode: "GRP-FN26A",
        mentorInviteCode: "MNT-FN901",
        members: ["Deniz Kaya (Proje Yöneticisi)", "Ahmet Yılmaz (Frontend)", "Can Demir (Veritabanı)"]
    },
    {
        id: "p2",
        title: "Gerçek Zamanlı Kod Derleyici & Algoritma Düellosu",
        creator: "Deniz Kaya",
        creatorRole: "Proje Lideri",
        desc: "Geliştiricilerin WebSocket üzerinden eşzamanlı olarak 1v1 kodlama mücadelesi yaptığı ve kod çıktılarının anlık derlendiği rekabetçi yazılım platformu.",
        tech: ["JavaScript", "C++", "C# .NET", "CSS3"],
        lookingFor: ["Backend Geliştirici", "C++ Sistem Mühendisi"],
        manager: "Deniz Kaya",
        advisor: null,
        advisorStatus: "unassigned",
        isCorporate: false,
        inviteCode: "GRP-DU26B",
        mentorInviteCode: "MNT-DU902",
        members: ["Deniz Kaya (Proje Yöneticisi)"]
    },
    {
        id: "p3",
        title: "Akıllı Şehir & IoT Enerji İzleme Portalı",
        creator: "Barış Özcan",
        creatorRole: "Danışman / Mimari Lider",
        desc: "Şehir sensörlerinden toplanan verilerin gerçek zamanlı harita üzerinde görselleştirildiği, anomali tespiti yapan yüksek performanslı web sistemi.",
        tech: ["HTML5", "CSS3", "JavaScript", "SQL"],
        lookingFor: ["Frontend Geliştirici", "UI/UX Tasarımcı", "Veritabanı Mimarı"],
        manager: "Can Demir",
        advisor: "Barış Özcan",
        advisorStatus: "active",
        isCorporate: true,
        inviteCode: "GRP-IO26C",
        mentorInviteCode: "MNT-IO903",
        members: ["Can Demir (Proje Yöneticisi)"]
    }
];

function generateGroupCode() {
    return "GRP-" + Math.random().toString(36).substring(2, 7).toUpperCase();
}

function generateMentorCode() {
    return "MNT-" + Math.random().toString(36).substring(2, 7).toUpperCase();
}

function buildMentorInviteUrl(mentorCode) {
    if (typeof window === "undefined" || !window.location) return `?mentorInvite=${encodeURIComponent(mentorCode)}`;
    const origin = (window.location.origin && window.location.origin !== "null") ? window.location.origin : "";
    const path = window.location.pathname || "";
    return `${origin}${path}?mentorInvite=${encodeURIComponent(mentorCode)}`;
}

// Proje Yöneticisi (ekibi yönetir) ile Danışman (ekip üyesi olmadan Danışman Panelinden takip eder) ayrı rollerdir.
function normalizeProject(p) {
    const def = defaultProjects.find(d => d.id === p.id);
    const strip = m => String(m).replace(/\s*\(.*\)$/, '').trim();
    if (!p.manager) {
        if (def) {
            p.manager = def.manager;
            p.advisor = def.advisor || null;
        } else if (/danışman|mentör/i.test(p.creatorRole || '')) {
            p.advisor = p.creator;
            const cand = (p.members || []).find(m => !/mentör|danışman/i.test(m));
            p.manager = cand ? strip(cand) : null;
        } else {
            p.manager = p.creator;
            p.advisor = p.advisor || null;
        }
    }
    if (!p.advisor) {
        const legacyAdv = (p.members || []).find(m => /\((Danışman|Mentör)\)/i.test(m));
        if (legacyAdv) p.advisor = strip(legacyAdv);
    }
    if (!p.inviteCode) {
        p.inviteCode = (def && def.inviteCode) ? def.inviteCode : generateGroupCode();
    }
    if (!p.mentorInviteCode || p.mentorInviteCode === p.inviteCode) {
        p.mentorInviteCode = (def && def.mentorInviteCode) ? def.mentorInviteCode : generateMentorCode();
    }
    p.advisorStatus = p.advisor ? (p.advisorStatus || 'active') : 'unassigned';
    p.category = p.category || (def && def.category) || (p.isCorporate ? "Kurumsal / Yarışma" : "Topluluk");
    p.referenceCode = p.referenceCode || null;
    p.university = p.university || null;
    p.repoUrl = String(p.repoUrl || (def && def.repoUrl) || "").trim();
    p.liveUrl = String(p.liveUrl || (def && def.liveUrl) || "").trim();

    // Danışman ekip üyesi olarak listelenmez; yalnızca Danışman Paneli üzerinden takip eder.
    const others = (p.members || []).filter(m => {
        const n = strip(m);
        return n !== p.manager && n !== p.advisor && !/\((Mentör|Yönetici|Danışman|Proje Yöneticisi)/i.test(m);
    });
    p.members = [
        ...(p.manager ? [`${p.manager} (Proje Yöneticisi)`] : []),
        ...others
    ];
    return p;
}

function findProjectByGroupCode(code) {
    const norm = String(code || "").trim().toUpperCase();
    if (!norm) return null;
    return getProjects().find(p => String(p.inviteCode || "").trim().toUpperCase() === norm) || null;
}

function findProjectByMentorCode(code) {
    const norm = String(code || "").trim().toUpperCase();
    if (!norm) return null;
    return getProjects().find(p => String(p.mentorInviteCode || "").trim().toUpperCase() === norm) || null;
}

function copyProjectCode(text, label = "Kod") {
    const val = String(text || "").trim();
    if (!val) return;
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(() => {
            alert(`📋 ${label} panoya kopyalandı:\n${val}`);
        }).catch(() => {
            alert(`📋 ${label}:\n${val}`);
        });
    } else {
        alert(`📋 ${label}:\n${val}`);
    }
}

function copyMentorInviteLink(projId) {
    const proj = getProjects().find(p => p.id === projId);
    if (!proj) return;
    const url = buildMentorInviteUrl(proj.mentorInviteCode);
    copyProjectCode(url, `"${proj.title}" Danışman Takip Linki (${proj.mentorInviteCode})`);
}

function openJoinByCodeModal(prefillCode = "") {
    const modal = document.getElementById("join-code-modal");
    const inp = document.getElementById("join-modal-code-input");
    if (inp) inp.value = prefillCode || "";
    if (modal) modal.classList.remove("hidden");
    previewInAppJoinCode();
}

function closeJoinByCodeModal() {
    const modal = document.getElementById("join-code-modal");
    if (modal) modal.classList.add("hidden");
}

function previewInAppJoinCode() {
    const inp = document.getElementById("join-modal-code-input");
    const preview = document.getElementById("join-modal-preview");
    const roleWrap = document.getElementById("join-modal-role-wrap");
    if (!inp || !preview) return;

    const code = inp.value.trim().toUpperCase();
    if (!code) {
        preview.className = "proj-code-preview";
        preview.innerText = "Kodu yazdığınızda proje bilgisi ve katılacağınız rol otomatik algılanır.";
        if (roleWrap) roleWrap.classList.add("hidden");
        return;
    }

    const mentorMatch = findProjectByMentorCode(code);
    if (mentorMatch) {
        if (roleWrap) roleWrap.classList.add("hidden");
        preview.className = "proj-code-preview success";
        preview.innerHTML = `<i class="fa-solid fa-user-graduate"></i> <strong>Danışman Takip Kodu:</strong> "${escapeHtml(mentorMatch.title)}" projesine ekip üyesi olmadan <strong>Danışman Paneli</strong> üzerinden bağlanacaksınız.`;
        return;
    }

    const groupMatch = findProjectByGroupCode(code);
    if (groupMatch) {
        if (roleWrap) roleWrap.classList.remove("hidden");
        preview.className = "proj-code-preview success";
        preview.innerHTML = `<i class="fa-solid fa-users"></i> <strong>Grup Kodu:</strong> "${escapeHtml(groupMatch.title)}" ekibine katılacaksınız (Yönetici: ${escapeHtml(groupMatch.manager || groupMatch.creator)}).`;
        return;
    }

    if (roleWrap) roleWrap.classList.add("hidden");
    preview.className = code.length >= 5 ? "proj-code-preview error" : "proj-code-preview";
    preview.innerText = code.length >= 5 ? "Bu koda ait aktif proje bulunamadı." : "Kod kontrol ediliyor...";
}

function submitJoinByCode() {
    const inp = document.getElementById("join-modal-code-input");
    const roleSel = document.getElementById("join-modal-member-role");
    const code = inp ? inp.value.trim().toUpperCase() : "";
    if (!code) return;

    const memberRole = roleSel ? roleSel.value : "Geliştirici";
    const result = handleIncomingInviteLink(code, null, memberRole, false);
    if (result && result.ok) {
        closeJoinByCodeModal();
    }
}

function handleIncomingInviteLink(rawCode, expectedType = null, memberRole = "Geliştirici", silentIfMissing = false) {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) return { ok: false };

    const projects = getProjects();
    const meName = (userProfile && (userProfile.username || userProfile.name)) || "Kullanıcı";
    const meEmail = (userProfile && userProfile.email) ? userProfile.email.toLowerCase() : "";

    const mentorProj = (expectedType !== "group") ? projects.find(p => String(p.mentorInviteCode || "").toUpperCase() === code) : null;
    if (mentorProj) {
        mentorProj.advisor = meName;
        mentorProj.advisorEmail = meEmail || mentorProj.advisorEmail;
        mentorProj.advisorStatus = "active";
        mentorProj.isCorporate = true;
        mentorProj.members = (mentorProj.members || []).filter(m => !m.startsWith(meName + " (") && !/\(Danışman\)/i.test(m));
        const updated = projects.map(p => p.id === mentorProj.id ? normalizeProject(mentorProj) : p);
        saveProjects(updated);

        userProfile.role = "danisman";
        userProfile.originalRole = "danisman";
        userProfile.isMentorAccount = true;
        userProfile.registeredWithProject = true;
        saveUserProfileToStorage();
        if (meEmail) saveUserToDb(meEmail, userProfile);
        startMentorApp();
        renderProjects("my");
        alert(`🎓 "${mentorProj.title}" projesine Danışman Kodu (${code}) ile bağlandınız!\n\nEkip üyesi olarak değil, Danışman Paneliniz üzerinden görevleri takip edebilirsiniz.`);
        return { ok: true, mode: "mentor", project: mentorProj };
    }

    const groupProj = (expectedType !== "mentor") ? projects.find(p => String(p.inviteCode || "").toUpperCase() === code) : null;
    if (groupProj) {
        if (!(groupProj.members || []).some(m => m.startsWith(meName + " ("))) {
            groupProj.members = [...(groupProj.members || []), `${meName} (${memberRole})`];
        }
        const updated = projects.map(p => p.id === groupProj.id ? normalizeProject(groupProj) : p);
        saveProjects(updated);

        userProfile.registeredWithProject = true;
        saveUserProfileToStorage();
        if (meEmail) saveUserToDb(meEmail, userProfile);
        switchView("projects");
        renderProjects("my");
        alert(`🚀 "${groupProj.title}" projesine Grup Kodu (${code}) ile ${memberRole} olarak katıldınız!`);
        return { ok: true, mode: "group", project: groupProj };
    }

    if (!silentIfMissing) {
        alert("❌ Geçersiz kod! Lütfen Grup Kodunu (GRP-...) veya Danışman Takip Kodunu (MNT-...) kontrol edin.");
    }
    return { ok: false };
}

// ============================================================
// PROJE OLUŞTURMA / BAŞVURU KİLİDİ: DERS SEVİYESİNE GÖRE (PUAN/LİG DEĞİL)
// Her dil için ayrı eşik: soru bankası büyüdükçe gereken seviye artar.
//   40 soruluk dil -> 25. seviye, her ek 10 soru +1 seviye (ders sayısını geçemez)
// Danışman davetiyle gelenler seviye fark etmeksizin projeye katılabilir.
// ============================================================
const PROJECT_BASE_QUESTIONS = 40;
const PROJECT_BASE_LEVEL = 25;
const PROJECT_QUESTIONS_PER_EXTRA_LEVEL = 10;
const PROJECT_LANG_LABELS = { html: 'HTML', sql: 'SQL', python: 'Python', csharp: 'C#', cpp: 'C++' };

function getProjectUnlockLevel(langKey) {
    const totalLessons = (typeof courseDataByLang !== 'undefined' && courseDataByLang[langKey]) ? courseDataByLang[langKey].length : 30;
    const q = (typeof quizBank !== 'undefined' && quizBank[langKey]) ? quizBank[langKey].length : PROJECT_BASE_QUESTIONS;
    const extra = Math.floor(Math.max(0, q - PROJECT_BASE_QUESTIONS) / PROJECT_QUESTIONS_PER_EXTRA_LEVEL);
    return Math.min(totalLessons, PROJECT_BASE_LEVEL + extra);
}

// Dil bazlı ulaşılan en yüksek seviye ({html: 12, python: 27 ...})
function getLangProgress() {
    const lp = Object.assign({}, userProfile.langProgress || {});
    const key = getLanguageKey(selectedLang);
    lp[key] = Math.max(lp[key] || 0, unlockedLevel || 0);
    return lp;
}

function getProjectEligibility() {
    const lp = getLangProgress();
    const rows = Object.keys(PROJECT_LANG_LABELS).map(key => ({
        key,
        label: PROJECT_LANG_LABELS[key],
        level: lp[key] || 0,
        need: getProjectUnlockLevel(key)
    }));
    return { ok: rows.some(r => r.level >= r.need), rows };
}

function canCreateOrApplyProject() {
    return true; // Kurumsal projeler için seviye şartı aranmaz; topluluk projelerinde kural modal içinde dinamik kontrol edilir
}

function showProjectLevelLock() {
    const e = getProjectEligibility();
    const lines = e.rows.filter(r => r.level > 0 || r.key === getLanguageKey(selectedLang))
        .map(r => `• ${r.label}: ${r.level}/${r.need}. seviye`).join('\n');
    alert(`💡 Bilgilendirme:\n\nKurumsal / Yarışma projelerini 0 seviye ile hemen başlatabilirsiniz. Topluluk projelerinde ise akran liderliği için seviye şartı geçerlidir.\n\n${lines}`);
}

function getProjects() {
    const saved = localStorage.getItem("codplus_projects");
    if (saved) {
        try { return JSON.parse(saved).map(normalizeProject); } catch(e) {}
    }
    return defaultProjects.map(normalizeProject);
}

function saveProjects(projects) {
    localStorage.setItem("codplus_projects", JSON.stringify(projects));
}

let currentProjectFilter = 'all';

function filterProjects(filterType) {
    currentProjectFilter = filterType;
    const buttons = document.querySelectorAll(".proj-filter-btn");
    buttons.forEach(b => {
        if (b.getAttribute("data-filter") === filterType) b.classList.add("active");
        else b.classList.remove("active");
    });
    renderProjects(filterType);
}

function renderProjects(filter = currentProjectFilter) {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;
    grid.innerHTML = "";

    // Gelen proje davetlerini render et
    if (typeof renderProjectInvites === 'function') {
        renderProjectInvites();
    }

    const projects = getProjects();
    const statTotal = document.getElementById("proj-stat-total");
    const statOpen = document.getElementById("proj-stat-open");

    let totalOpen = 0;
    projects.forEach(p => { totalOpen += (p.lookingFor ? p.lookingFor.length : 0); });
    if (statTotal) statTotal.innerText = projects.length;
    if (statOpen) statOpen.innerText = totalOpen;

    // Proje oluşturma butonu her zaman aktiftir (Kurumsal projeler 0 seviye ile açılabilir)
    const createBtn = document.querySelector('#view-projects button[onclick="openCreateProjectModal()"]');
    if (createBtn) {
        createBtn.style.opacity = "";
        createBtn.title = "Yeni bir kurumsal yarışma veya topluluk projesi başlat";
        const lbl = createBtn.querySelector('span');
        if (lbl) lbl.innerText = "Yeni Proje & Ekip Oluştur";
    }

    const filtered = projects.filter(p => {
        if (filter === 'all') return true;
        if (filter === 'frontend') return p.lookingFor && p.lookingFor.some(r => r.toLowerCase().includes('frontend'));
        if (filter === 'backend') return p.lookingFor && p.lookingFor.some(r => r.toLowerCase().includes('backend'));
        if (filter === 'db') return p.lookingFor && p.lookingFor.some(r => r.toLowerCase().includes('veritabanı') || r.toLowerCase().includes('db'));
        if (filter === 'my') {
            const me = (userProfile.username || 'Deniz Kaya');
            const meEmail = (userProfile.email || '').toLowerCase();
            return p.creator === me ||
                p.manager === me ||
                p.advisor === me ||
                (p.advisorEmail && meEmail && p.advisorEmail.toLowerCase() === meEmail) ||
                (p.members || []).some(m => m.startsWith(me + ' ('));
        }
        return true;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align:center; padding:40px; background:rgba(15,23,42,0.4); border-radius:18px; border:1px dashed var(--glass-border);">
                <i class="fa-solid fa-folder-open" style="font-size:36px; color:#64748b; margin-bottom:10px;"></i>
                <p style="color:#94a3b8; font-size:14px; margin:0;">Bu filtreye uygun proje bulunamadı. Yeni bir proje oluşturarak ekibinizi kurabilirsiniz!</p>
            </div>
        `;
        return;
    }

    const allTasks = typeof getTasks === 'function' ? getTasks() : [];
    const isMentor = (userProfile.role === 'danisman');

    filtered.forEach(proj => {
        const meName = (userProfile.username || 'Deniz Kaya');
        const isOwner = proj.creator === meName || proj.manager === meName;
        const projTasks = allTasks.filter(t => t.projectId === proj.id);
        const totalT = projTasks.length;
        const doneT = projTasks.filter(t => t.status === 'completed').length;
        const percent = totalT > 0 ? Math.round((doneT / totalT) * 100) : 0;

        // Aranan roller etiketleri
        let rolesHtml = '';
        if (proj.lookingFor && proj.lookingFor.length > 0) {
            rolesHtml = proj.lookingFor.map(r => {
                let badgeClass = 'badge-role-frontend';
                const rLow = r.toLowerCase();
                if (rLow.includes('backend')) badgeClass = 'badge-role-backend';
                else if (rLow.includes('veritabanı')) badgeClass = 'badge-role-db';
                else if (rLow.includes('mobil')) badgeClass = 'badge-role-mobile';
                else if (rLow.includes('ui')) badgeClass = 'badge-role-ui';
                else if (rLow.includes('devops')) badgeClass = 'badge-role-devops';
                return `<span class="proj-badge ${badgeClass}" style="font-size:11px; padding:3px 9px; border-radius:8px; font-weight:600;"><i class="fa-solid fa-user-plus"></i> ${escapeHtml(r)} Aranıyor</span>`;
            }).join(' ');
        } else {
            rolesHtml = '<span style="font-size:11.5px; color:#10b981;"><i class="fa-solid fa-check"></i> Ekip Kadrosu Tamamlandı</span>';
        }

        // Teknolojiler
        const techHtml = (proj.tech || []).map(t => 
            `<span style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); color:#cbd5e1; font-size:11px; padding:2px 8px; border-radius:6px;">${escapeHtml(t)}</span>`
        ).join(' ');

        // Ekip üyeleri
        const membersHtml = (proj.members || []).map(m => {
            let color = '#38bdf8', bg = 'rgba(56,189,248,0.1)', bd = 'rgba(56,189,248,0.3)', icon = 'fa-circle-user';
            if (/\(Proje Yöneticisi\)/.test(m)) { color = '#f59e0b'; bg = 'rgba(245,158,11,0.1)'; bd = 'rgba(245,158,11,0.35)'; icon = 'fa-user-tie'; }
            else if (/\(Danışman\)/.test(m)) { color = '#a78bfa'; bg = 'rgba(167,139,250,0.1)'; bd = 'rgba(167,139,250,0.35)'; icon = 'fa-user-graduate'; }
            return `<span style="background:${bg}; color:${color}; border:1px solid ${bd}; font-size:11px; padding:2px 8px; border-radius:12px;"><i class="fa-solid ${icon}"></i> ${escapeHtml(m)}</span>`;
        }).join(' ');

        const isCorp = !!(proj.advisor || proj.isCorporate);
        const canViewCodes = isOwner || isMentor || (proj.members || []).some(m => m.startsWith(meName + ' ('));
        const card = document.createElement("div");
        card.className = "project-card";
        card.innerHTML = `
            <div>
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px; gap:8px;">
                    <h3 style="font-size:16.5px; color:#f8fafc; font-weight:700; margin:0 0 4px 0;">${escapeHtml(proj.title)}</h3>
                    <span style="font-size:11px; background:${isCorp ? 'rgba(167,139,250,0.15)' : 'rgba(56,189,248,0.15)'}; color:${isCorp ? '#c084fc' : '#38bdf8'}; border:1px solid ${isCorp ? 'rgba(167,139,250,0.35)' : 'rgba(56,189,248,0.35)'}; padding:2px 8px; border-radius:8px; font-weight:700; white-space:nowrap;">
                        ${isCorp ? '<i class="fa-solid fa-graduation-cap"></i> ' + escapeHtml(proj.category || 'Kurumsal / Proje') : '<i class="fa-solid fa-users"></i> Topluluk (Akran)'}
                    </span>
                </div>
                <div style="font-size:12px; color:#94a3b8; margin-bottom:4px;">
                    <i class="fa-solid fa-user-tie" style="color:#f59e0b;"></i> Proje Yöneticisi: <strong style="color:#e2e8f0;">${escapeHtml(proj.manager || proj.creator || 'Atanmadı')}</strong>
                </div>
                ${isCorp ? `
                <div style="font-size:12px; color:#94a3b8; margin-bottom:8px; padding:6px 9px; border-radius:9px; background:rgba(167,139,250,0.07); border:1px solid rgba(167,139,250,0.2);" title="Danışman ekip üyesi değildir; Danışman Panelinden tüm görevleri takip eder.">
                    <i class="fa-solid fa-user-graduate" style="color:#a78bfa;"></i> Danışman Takip Paneli:
                    ${proj.advisor
                        ? `<strong style="color:#e2e8f0;">${escapeHtml(proj.advisor)}</strong> <span style="font-size:10.5px; color:#c4b5fd;">· Ekip üyesi değil, panelden izler</span>`
                        : `<span style="color:#94a3b8;">Henüz atanmadı <em>(isteğe bağlı)</em></span>`}
                </div>
                ` : `
                <div style="font-size:12px; color:#94a3b8; margin-bottom:8px;">
                    <i class="fa-solid fa-people-arrows" style="color:#38bdf8;"></i> Model: <strong style="color:#e2e8f0;">Akran İncelemesi</strong>
                    <span style="font-size:10.5px; color:#64748b;"> · danışmansız doğrudan yönetici onayı</span>
                </div>
                `}
                ${canViewCodes ? `
                <div style="display:flex; flex-direction:column; gap:6px; margin-bottom:12px;">
                    <div class="proj-code-pill group">
                        <span><i class="fa-solid fa-key"></i> Grup Kodu (Ekip): <strong>${escapeHtml(proj.inviteCode || proj.id.toUpperCase())}</strong></span>
                        <button type="button" class="proj-code-copy-btn" onclick="copyProjectCode('${escapeHtml(proj.inviteCode)}', 'Grup Kodu')">Kopyala</button>
                    </div>
                    <div class="proj-code-pill mentor">
                        <span><i class="fa-solid fa-user-shield"></i> Danışman Kodu (Takip): <strong>${escapeHtml(proj.mentorInviteCode)}</strong></span>
                        <div style="display:flex; gap:4px;">
                            <button type="button" class="proj-code-copy-btn" onclick="copyProjectCode('${escapeHtml(proj.mentorInviteCode)}', 'Danışman Takip Kodu')">Kod</button>
                            <button type="button" class="proj-code-copy-btn" onclick="copyMentorInviteLink('${proj.id}')">Linki Kopyala</button>
                        </div>
                    </div>
                </div>
                ` : ''}
                <p style="font-size:13px; color:#cbd5e1; line-height:1.5; margin-bottom:14px;">
                    ${escapeHtml(proj.desc)}
                </p>
                
                <!-- Sprint / Görev İlerlemesi -->
                <div style="margin-bottom:14px; background:rgba(15,23,42,0.6); padding:10px 12px; border-radius:12px; border:1px solid rgba(255,255,255,0.06);">
                    <div style="display:flex; justify-content:space-between; font-size:11.5px; color:#cbd5e1; margin-bottom:5px;">
                        <span><i class="fa-solid fa-list-check" style="color:#f59e0b;"></i> Görev & İlerleme:</span>
                        <strong style="color:#10b981;">%${percent} (${doneT}/${totalT} Tamamlandı)</strong>
                    </div>
                    <div style="height:6px; background:rgba(255,255,255,0.08); border-radius:6px; overflow:hidden;">
                        <div style="height:100%; width:${percent}%; background:linear-gradient(90deg, #38bdf8, #10b981); border-radius:6px; transition:width 0.4s ease;"></div>
                    </div>
                </div>

                <div style="margin-bottom:12px;">
                    <div style="font-size:11.5px; font-weight:700; color:#f59e0b; margin-bottom:6px; text-transform:uppercase; letter-spacing:0.5px;">Açık Pozisyonlar & İhtiyaçlar:</div>
                    <div style="display:flex; flex-wrap:wrap; gap:6px;">
                        ${rolesHtml}
                    </div>
                </div>

                <div style="margin-bottom:14px;">
                    <div style="font-size:11.5px; font-weight:700; color:#94a3b8; margin-bottom:6px; text-transform:uppercase; letter-spacing:0.5px;">Teknolojiler:</div>
                    <div style="display:flex; flex-wrap:wrap; gap:5px;">
                        ${techHtml}
                    </div>
                </div>

                <div style="margin-bottom:16px;">
                    <div style="font-size:11.5px; font-weight:700; color:#94a3b8; margin-bottom:6px; text-transform:uppercase; letter-spacing:0.5px;">Mevcut Ekip Üyeleri:</div>
                    <div style="display:flex; flex-wrap:wrap; gap:6px;">
                        ${membersHtml}
                    </div>
                </div>
            </div>

            <div style="display:flex; gap:6px; flex-wrap:wrap; border-top:1px solid var(--glass-border); padding-top:12px; margin-top:10px;">
                <button type="button" onclick="openProjectTasks('${proj.id}')" style="background:rgba(245,158,11,0.15); border:1px solid #f59e0b; color:#f59e0b; border-radius:12px; padding:8px 12px; font-size:12px; cursor:pointer; font-weight:600; display:flex; align-items:center; gap:5px;">
                    <i class="fa-solid fa-list-check"></i> Görev Panosu
                </button>
                <button type="button" onclick="openProjectWorkspacePreview('${proj.id}')" style="background:rgba(14,165,233,0.15); border:1px solid #38bdf8; color:#7dd3fc; border-radius:12px; padding:8px 12px; font-size:12px; cursor:pointer; font-weight:600; display:flex; align-items:center; gap:5px;">
                    <i class="fa-brands fa-github"></i> Kod &amp; Sistem${(proj.repoUrl || proj.liveUrl) ? ' ●' : ''}
                </button>
                ${isOwner || isMentor ? `
                    <button type="button" class="btn-primary" onclick="openAddMemberToProject('${proj.id}')" style="flex:1; border-radius:12px; padding:8px 12px; font-size:12px;">
                        <i class="fa-solid fa-user-plus"></i> Arkadaş Davet Et
                    </button>
                    <button type="button" onclick="openAssignTaskModal('${proj.id}')" style="background:rgba(56,189,248,0.15); border:1px solid #38bdf8; color:#38bdf8; border-radius:12px; padding:8px 10px; font-size:12px; cursor:pointer; font-weight:600;">
                        <i class="fa-solid fa-plus"></i> Görev Ata
                    </button>
                ` : `
                    ${(proj.members || []).some(m => m.startsWith(meName + ' (')) ? `
                    <div style="flex:1; font-size:12px; color:#10b981; display:flex; align-items:center; gap:6px; font-weight:600;"><i class="fa-solid fa-circle-check"></i> Ekipte yer alıyorsun</div>
                    ` : (canCreateOrApplyProject() ? `
                    <button type="button" class="btn-primary" onclick="applyToProject('${proj.id}')" style="flex:1; border-radius:12px; padding:8px 12px; font-size:12px;">
                        <i class="fa-solid fa-paper-plane"></i> Başvur
                    </button>
                    ` : `
                    <button type="button" onclick="showProjectLevelLock()" title="Başvuru için dil seviyesi yetersiz" style="flex:1; border-radius:12px; padding:8px 12px; font-size:12px; background:rgba(100,116,139,0.15); border:1px solid #64748b; color:#94a3b8; cursor:pointer; font-weight:600;">
                        <i class="fa-solid fa-lock"></i> Başvuru (Seviye Kilidi)
                    </button>
                    `)}
                    <button type="button" onclick="openChatMessengerModal('${escapeHtml(proj.advisor || proj.manager || proj.creator)}')" style="background:rgba(168,85,247,0.15); border:1px solid #a855f7; color:#a855f7; border-radius:12px; padding:8px 12px; font-size:12px; cursor:pointer; font-weight:600; display:flex; align-items:center; gap:5px;">
                        <i class="fa-solid fa-comment-dots"></i> Mentöre Yaz
                    </button>
                `}
            </div>
        `;
        grid.appendChild(card);
    });
}

function selectProjType(type) {
    const corpRadio = document.getElementById("radio-type-corp");
    const commRadio = document.getElementById("radio-type-comm");
    const corpCard = document.getElementById("lbl-proj-type-corp");
    const commCard = document.getElementById("lbl-proj-type-comm");
    const corpBox = document.getElementById("new-proj-corporate-box");
    const commBox = document.getElementById("new-proj-community-box");
    const mentorNameInput = document.getElementById("new-proj-mentor-name");
    const mentorEmailInput = document.getElementById("new-proj-mentor-email");

    if (type === 'kurumsal') {
        if (corpRadio) corpRadio.checked = true;
        if (corpCard) {
            corpCard.style.borderColor = "#a78bfa";
            corpCard.style.background = "rgba(167,139,250,0.15)";
        }
        if (commCard) {
            commCard.style.borderColor = "var(--glass-border)";
            commCard.style.background = "rgba(255,255,255,0.03)";
        }
        if (corpBox) corpBox.style.display = "block";
        if (commBox) commBox.style.display = "none";
        if (mentorNameInput) mentorNameInput.required = false;
        if (mentorEmailInput) mentorEmailInput.required = false;
    } else {
        if (commRadio) commRadio.checked = true;
        if (commCard) {
            commCard.style.borderColor = "#38bdf8";
            commCard.style.background = "rgba(56,189,248,0.15)";
        }
        if (corpCard) {
            corpCard.style.borderColor = "var(--glass-border)";
            corpCard.style.background = "rgba(255,255,255,0.03)";
        }
        if (corpBox) corpBox.style.display = "none";
        if (commBox) commBox.style.display = "block";
        if (mentorNameInput) mentorNameInput.required = false;
        if (mentorEmailInput) mentorEmailInput.required = false;

        const statusEl = document.getElementById("comm-level-status");
        if (statusEl) {
            const elig = getProjectEligibility();
            const userXpTotal = userProfile.xp || userXp || 0;
            if (elig.ok || userXpTotal >= 300) {
                statusEl.innerHTML = `<span style="color:#4ade80;"><i class="fa-solid fa-circle-check"></i> Yetkinlik Doğrulandı: Topluluk projenizi başlatabilir ve ekibinizi yönetebilirsiniz.</span>`;
            } else {
                statusEl.innerHTML = `<span style="color:#f59e0b;"><i class="fa-solid fa-triangle-exclamation"></i> Topluluk projeleri açmak için en az 5. seviyeye ulaşmanız veya 300 XP kazanmanız gerekmektedir (Mevcut XP: ${userXpTotal}).</span>`;
            }
        }
    }
}

function openCreateProjectModal() {
    const modal = document.getElementById("create-project-modal");
    if (modal) modal.classList.remove("hidden");
    selectProjType('kurumsal');

    // Arkadaş listesini doldur (yalnızca kabul edilmiş arkadaşlar)
    const picker = document.getElementById("new-proj-friends-picker");
    if (picker) {
        const friends = getFriends().filter(f => f.status === 'accepted');
        if (friends.length === 0) {
            picker.innerHTML = `
                <div style="font-size:12px; color:#f59e0b; padding:6px; display:flex; align-items:center; gap:6px;">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <span>Henüz arkadaş listenizde kimse bulunmuyor. Projenizi oluşturduktan sonra Takım Davet Kodu ile arkadaşlarınızı doğrudan çağırabilirsiniz.</span>
                </div>
            `;
        } else {
            picker.innerHTML = friends.map(f => `
                <label style="display:flex; align-items:center; gap:8px; font-size:12px; color:#e2e8f0; background:rgba(30,41,59,0.5); padding:6px 10px; border-radius:8px; cursor:pointer;">
                    <input type="checkbox" name="proj_friend_member" value="${escapeHtml(f.name)}">
                    <span>${f.avatar || '👨‍💻'} <strong>${escapeHtml(f.name)}</strong> (${escapeHtml(f.field || 'Geliştirici')})</span>
                </label>
            `).join('');
        }
    }
}

function closeCreateProjectModal() {
    const modal = document.getElementById("create-project-modal");
    if (modal) modal.classList.add("hidden");
}

function submitCreateProject() {
    const isCorp = document.getElementById("radio-type-corp") ? document.getElementById("radio-type-corp").checked : true;
    
    if (!isCorp && !userProfile.registeredWithProject) {
        const elig = getProjectEligibility();
        const userXpTotal = userProfile.xp || userXp || 0;
        if (!elig.ok && userXpTotal < 300) {
            alert("⚠️ Topluluk Projesi Şartı:\n\nTopluluk projesi başlatabilmek ve diğer öğrencilere liderlik edebilmek için en az 5. seviyeye ulaşmanız veya 300 XP kazanmış olmanız gerekmektedir.\n\nEğer Teknofest, TÜBİTAK veya Bitirme Tezi projeniz varsa 'Kurumsal / Yarışma Projesi' türünü seçerek 0 seviye ile hemen başlayabilirsiniz!");
            return;
        }
    }

    const title = document.getElementById("new-proj-title").value.trim();
    const desc = document.getElementById("new-proj-desc").value.trim();
    const techInput = document.getElementById("new-proj-tech").value.trim();
    const tech = techInput ? techInput.split(',').map(t => t.trim()).filter(Boolean) : ["HTML", "JavaScript"];
    const repoUrl = (document.getElementById("new-proj-repo-url") ? document.getElementById("new-proj-repo-url").value.trim() : "");
    const liveUrl = (document.getElementById("new-proj-live-url") ? document.getElementById("new-proj-live-url").value.trim() : "");

    const roleBoxes = document.querySelectorAll('input[name="proj_roles"]:checked');
    const lookingFor = Array.from(roleBoxes).map(cb => cb.value);

    // Seçilen arkadaşlar
    const friendBoxes = document.querySelectorAll('input[name="proj_friend_member"]:checked');
    const selectedFriends = Array.from(friendBoxes).map(cb => cb.value);

    const creatorName = userProfile.username || 'Deniz Kaya';
    const manager = creatorName; // Projeyi oluşturan her zaman Proje Yöneticisidir

    let advisor = null;
    let advisorEmail = null;
    let university = null;

    if (isCorp) {
        advisor = (document.getElementById("new-proj-mentor-name") ? document.getElementById("new-proj-mentor-name").value.trim() : "") || null;
        advisorEmail = (document.getElementById("new-proj-mentor-email") ? document.getElementById("new-proj-mentor-email").value.trim() : "") || null;
        university = (document.getElementById("new-proj-university") ? document.getElementById("new-proj-university").value.trim() : "") || "Üniversite Takımı";
    }

    const inviteCode = generateGroupCode();
    const mentorInviteCode = generateMentorCode();
    const mentorUrl = buildMentorInviteUrl(mentorInviteCode);

    // Danışman ekip üyesi olarak eklenmez; yalnızca Danışman Panelinden takip eder
    const membersList = [creatorName + " (Proje Yöneticisi)"];
    selectedFriends.forEach(f => {
        if (!membersList.some(m => m.startsWith(f))) {
            membersList.push(f + " (Geliştirici)");
        }
    });

    const newProj = normalizeProject({
        id: "proj_" + Date.now(),
        title,
        creator: creatorName,
        creatorRole: isCorp ? "Proje Yöneticisi (Kurumsal)" : "Proje Lideri (Akran)",
        desc,
        tech,
        lookingFor,
        manager,
        advisor: isCorp ? advisor : null,
        advisorEmail: isCorp ? advisorEmail : null,
        advisorStatus: (isCorp && (advisor || advisorEmail)) ? "invited" : "unassigned",
        university: isCorp ? university : null,
        isCorporate: isCorp,
        inviteCode,
        mentorInviteCode,
        repoUrl,
        liveUrl,
        members: membersList
    });

    const projects = getProjects();
    projects.unshift(newProj);
    saveProjects(projects);

    closeCreateProjectModal();
    renderProjects();

    if (isCorp) {
        const advNote = advisor ? `Danışman (${advisor}) ekip üyesi yapılmadan ayrı panel davetiyle eklendi.` : `Danışman ekleme isteğe bağlı bırakıldı; dilediğiniz zaman aşağıdaki kod veya linkle davet edebilirsiniz.`;
        alert(`🚀 "${title}" Projeniz Başarıyla Açıldı!\n\n👥 Ekip Grup Kodu: ${inviteCode}\n🎓 Danışman Takip Kodu: ${mentorInviteCode}\n🔗 Danışman Linki: ${mentorUrl}\n\n${advNote}`);
    } else {
        alert(`🎉 "${title}" Topluluk Projeniz Başarıyla Açıldı!\n\n👥 Ekip Grup Kodu: ${inviteCode}\n🎓 İsteğe Bağlı Danışman Kodu: ${mentorInviteCode}\nAkranlarınız Grup Kodu ile ekibe doğrudan katılabilir!`);
    }
}

function applyToProject(projId) {
    const projects = getProjects();
    const proj = projects.find(p => p.id === projId);
    if (!proj) return;
    alert(`👏 "${proj.title}" projesine başvurunuz Proje Yöneticisi ${proj.manager || proj.creator} adlı kişiye iletildi! Başvurunuz onaylandığında ekibe dahil olacaksınız.`);
}

// ============================================================
// PROJE KATILIM DAVETLERİ SİSTEMİ (INVITATION & APPROVAL)
// ============================================================

const defaultProjectInvites = [
    {
        id: "inv_1",
        projectId: "proj_1",
        projectTitle: "AI Harcama Analitiği & Fintech Paneli",
        inviter: "Zeynep Kaya (Kıdemli Mentör)",
        role: "Frontend Geliştirici",
        status: "pending",
        timestamp: "Yeni Davet"
    }
];

function getProjectInvites() {
    const saved = localStorage.getItem("codplus_project_invites");
    if (saved) {
        try { return JSON.parse(saved); } catch(e) {}
    }
    return defaultProjectInvites;
}

function saveProjectInvites(invites) {
    localStorage.setItem("codplus_project_invites", JSON.stringify(invites));
    renderProjectInvites();
}

function renderProjectInvites() {
    const container = document.getElementById("project-invites-container");
    if (!container) return;
    const invites = getProjectInvites().filter(i => i.status === 'pending');
    if (invites.length === 0) {
        container.style.display = "none";
        container.innerHTML = "";
        return;
    }
    container.style.display = "block";
    container.innerHTML = invites.map(inv => `
        <div class="project-invite-card">
            <div style="display:flex; align-items:center; gap:12px;">
                <div style="width:42px; height:42px; border-radius:50%; background:rgba(56,189,248,0.2); border:1px solid #38bdf8; display:flex; align-items:center; justify-content:center; font-size:20px;">
                    📬
                </div>
                <div>
                    <div style="font-size:14px; color:#f8fafc; font-weight:700;">
                        Proje Ekibi Katılım Daveti: <span style="color:#38bdf8;">"${escapeHtml(inv.projectTitle)}"</span>
                    </div>
                    <div style="font-size:12.5px; color:#cbd5e1; margin-top:2px;">
                        Davet Eden: <strong>${escapeHtml(inv.inviter)}</strong> | Teklif Edilen Rol: <span style="color:#10b981; font-weight:600;">${escapeHtml(inv.role)}</span>
                    </div>
                </div>
            </div>
            <div style="display:flex; gap:8px;">
                <button type="button" onclick="acceptProjectInvite('${inv.id}')" style="background:#10b981; border:none; color:white; padding:8px 16px; border-radius:12px; font-weight:700; font-size:13px; cursor:pointer; display:flex; align-items:center; gap:6px;">
                    <i class="fa-solid fa-check"></i> Kabul Et
                </button>
                <button type="button" onclick="rejectProjectInvite('${inv.id}')" style="background:rgba(239,68,68,0.2); border:1px solid #ef4444; color:#ef4444; padding:8px 14px; border-radius:12px; font-weight:600; font-size:13px; cursor:pointer;">
                    Reddet
                </button>
            </div>
        </div>
    `).join('');
}

function acceptProjectInvite(invId) {
    const invites = getProjectInvites();
    const inv = invites.find(i => i.id === invId);
    if (!inv) return;
    inv.status = 'accepted';
    saveProjectInvites(invites);

    // Projeye kullanıcıyı ekle
    const projects = getProjects();
    const proj = projects.find(p => p.id === inv.projectId);
    const myName = userProfile.username || 'Deniz Kaya';
    const roleTag = `${myName} (${inv.role})`;
    if (proj) {
        if (!proj.members.includes(roleTag) && !proj.members.includes(myName)) {
            proj.members.push(roleTag);
            saveProjects(projects);
            renderProjects();
        }
    }
    alert(`🎉 Harika! "${inv.projectTitle}" projesinin ekibine "${inv.role}" olarak katıldınız. Görev panosundan görevlerinizi takip edebilirsiniz!`);
}

function rejectProjectInvite(invId) {
    let invites = getProjectInvites();
    invites = invites.filter(i => i.id !== invId);
    saveProjectInvites(invites);
}

function openAddMemberToProject(projId) {
    const projects = getProjects();
    const proj = projects.find(p => p.id === projId);
    if (!proj) return;

    const modal = document.getElementById("invite-member-modal");
    if (!modal) return;

    document.getElementById("invite-project-id").value = projId;
    document.getElementById("invite-project-title").innerText = `Proje: ${proj.title}`;

    const friendSelect = document.getElementById("invite-friend-select");
    const friends = getFriends().filter(f => f.status === 'accepted');
    if (friends.length === 0) {
        alert("⚠️ Ekip üyesi davet edebilmeniz için önce arkadaş eklemelisiniz.");
        openFriendsModal();
        return;
    }
    friendSelect.innerHTML = friends.map(f => `
        <option value="${escapeHtml(f.name)}">${f.avatar || '👨‍💻'} ${escapeHtml(f.name)} (${escapeHtml(f.field || 'Geliştirici')})</option>
    `).join('');

    modal.classList.remove("hidden");
}

function closeInviteMemberModal() {
    const modal = document.getElementById("invite-member-modal");
    if (modal) modal.classList.add("hidden");
}

function submitSendProjectInvite() {
    const projId = document.getElementById("invite-project-id").value;
    const friendName = document.getElementById("invite-friend-select").value;
    const role = document.getElementById("invite-role-select").value;

    const projects = getProjects();
    const proj = projects.find(p => p.id === projId);
    if (!proj) return;

    const invites = getProjectInvites();
    invites.push({
        id: "inv_" + Date.now(),
        projectId: projId,
        projectTitle: proj.title,
        inviter: userProfile.role === 'danisman' ? `${userProfile.username || 'Deniz Kaya'} (Danışman)` : `${userProfile.username || 'Deniz Kaya'} (Proje Yöneticisi)`,
        byAdvisor: userProfile.role === 'danisman', // Danışman daveti: seviye şartı aranmaz
        role: role,
        status: "pending",
        timestamp: "Az önce"
    });
    saveProjectInvites(invites);

    closeInviteMemberModal();
    alert(`📩 ${friendName} adlı arkadaşınıza "${role}" rolü için katılım daveti gönderildi! Karşı taraf onayladığında projenin resmi ekibine dahil olacaktır.`);
}

// ============================================================
// GÖREV & SPRINT PANOSU SİSTEMİ (TASKS & CODE REVIEW)
// ============================================================

const defaultTasks = [
    {
        id: "task_1",
        projectId: "p1",
        projectTitle: "Fintech Akıllı Cüzdan & Harcama Analitiği",
        title: "Kullanıcı Kayıt & JWT Token Endpointi",
        desc: "Kullanıcıların e-posta ve şifreyle sisteme giriş yapabilmesi için güvenli bcrypt şifreleme ve JWT yetkilendirme middleware'ini kodlayın.",
        assignee: "Ahmet Yılmaz",
        tech: "Backend (Node/Python)",
        status: "review", // 'todo', 'in_progress', 'review' (yönetici incelemesinde), 'manager_approved' (danışman onayı bekliyor), 'completed'
        submissionNote: "Bcrypt hashleme ve JWT sign metotları tamamlandı, test edildi.",
        codeSnippet: "const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });\nres.json({ success: true, token });",
        mentorFeedback: ""
    },
    {
        id: "task_2",
        projectId: "p1",
        projectTitle: "Fintech Akıllı Cüzdan & Harcama Analitiği",
        title: "İlişkisel Veritabanı Harcama Tabloları",
        desc: "Harcamalar tablosunu (kategori, miktar, tarih) oluşturun ve user_id foreign key indexlemesini gerçekleştirin.",
        assignee: "Can Demir",
        tech: "SQL Veritabanı",
        status: "in_progress",
        submissionNote: "",
        codeSnippet: "",
        mentorFeedback: ""
    },
    {
        id: "task_3",
        projectId: "p2",
        projectTitle: "Gerçek Zamanlı Kod Derleyici & Algoritma Düellosu",
        title: "Responsive Menü ve Sipariş Kartları",
        desc: "Kafedeki içecek ve tatlıların resimli, fiyatlı kartlarını CSS Grid ve Flexbox ile mobil uyumlu tasarlayın.",
        assignee: "Elif Arslan",
        tech: "Frontend (HTML/JS)",
        status: "completed",
        submissionNote: "Tüm CSS grid ve card componentleri hazırlandı.",
        codeSnippet: ".menu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }",
        advisorApprovedBy: "Dr. Selim Tekin (Danışman)",
        mentorFeedback: "Harika responsive tasarım! Mobil kırılımlar çok akıcı olmuş.",
        managerApprovedBy: "Deniz Kaya",
        managerFeedback: "Ekip lideri olarak onaylandı, eline sağlık."
    },
    {
        id: "task_4",
        projectId: "p1",
        projectTitle: "Fintech Akıllı Cüzdan & Harcama Analitiği",
        title: "Harcama Kategorileri Arayüz Bileşeni",
        desc: "Harcamaları kategoriye göre listeleyen filtrelenebilir React bileşenini hazırlayın.",
        assignee: "Ahmet Yılmaz",
        tech: "Frontend (HTML/JS)",
        status: "manager_approved",
        submissionNote: "Bileşen ve filtre mantığı tamamlandı.",
        codeSnippet: "const filtered = items.filter(i => i.category === active);",
        managerApprovedBy: "Deniz Kaya (Proje Yöneticisi)",
        managerFeedback: "Kod temiz, filtre mantığı doğru çalışıyor. Danışmanın son incelemesi ve tamamlandı onayı bekleniyor.",
        advisorApprovedBy: "",
        mentorFeedback: ""
    }
];

// Eski kayıtlı görevlerdeki proje kimliklerini güncel projelerle eşle
const LEGACY_PROJECT_MAP = { proj_1: "p1", proj_2: "p2" };
function fixLegacyTask(t) {
    if (LEGACY_PROJECT_MAP[t.projectId]) {
        t.projectId = LEGACY_PROJECT_MAP[t.projectId];
        const p = defaultProjects.find(d => d.id === t.projectId);
        if (p) t.projectTitle = p.title;
    }
    return t;
}

function getTasks() {
    const saved = localStorage.getItem("codplus_project_tasks");
    if (saved) {
        try { return JSON.parse(saved).map(fixLegacyTask); } catch(e) {}
    }
    return defaultTasks;
}

// ============================================================
// DANIŞMAN: ÖĞRENCİ ÖN İZLEMESİ (GİZLİLİK KORUMALI ANALİZ)
// Not: Özel mesajlar ve COD+ Asistan (AI) sohbetleri kesinlikle hariç tutulur.
// ============================================================
const ADVISOR_STUDENT_ANALYTICS_BASELINE = {
    "Deniz Kaya": {
        streakDays: 6,
        xp: 1240,
        lastActiveLabel: "Bugün",
        statusTag: "Düzenli İlerliyor",
        statusColor: "#34d399",
        languages: [
            { key: "javascript", name: "JavaScript", completed: 34, total: 50, miniDone: 3 },
            { key: "sql", name: "SQL", completed: 24, total: 50, miniDone: 2 },
            { key: "html", name: "HTML5", completed: 30, total: 30, miniDone: 3 }
        ],
        focusTopics: ["Asenkron JS (Promise/Fetch)", "SQL Pencere Fonksiyonları"]
    },
    "Ahmet Yılmaz": {
        streakDays: 4,
        xp: 890,
        lastActiveLabel: "Dün",
        statusTag: "İyi İlerliyor",
        statusColor: "#38bdf8",
        languages: [
            { key: "html", name: "HTML5", completed: 28, total: 30, miniDone: 2 },
            { key: "css", name: "CSS3", completed: 26, total: 40, miniDone: 2 },
            { key: "javascript", name: "JavaScript", completed: 18, total: 50, miniDone: 1 }
        ],
        focusTopics: ["CSS Grid Yerleşimi", "DOM Olay Yönetimi"]
    },
    "Can Demir": {
        streakDays: 1,
        xp: 610,
        lastActiveLabel: "4 gün önce",
        statusTag: "Takip Önerilir",
        statusColor: "#fbbf24",
        languages: [
            { key: "sql", name: "SQL", completed: 21, total: 50, miniDone: 2 },
            { key: "python", name: "Python", completed: 15, total: 40, miniDone: 1 }
        ],
        focusTopics: ["SQL JOIN & GROUP BY", "Python Hata Yakalama"]
    },
    "Esma": {
        streakDays: 5,
        xp: 740,
        lastActiveLabel: "Bugün",
        statusTag: "Düzenli İlerliyor",
        statusColor: "#34d399",
        languages: [
            { key: "html", name: "HTML5", completed: 22, total: 30, miniDone: 2 },
            { key: "csharp", name: "C#", completed: 14, total: 50, miniDone: 1 }
        ],
        focusTopics: ["C# Koleksiyonlar & LINQ"]
    }
};

function getAdvisorTeamAnalytics() {
    if (typeof isMentorUser === "function" && !isMentorUser()) return [];

    const advisorName = (userProfile && (userProfile.name || userProfile.username)) || "";
    const allProjects = (typeof getProjects === "function" ? getProjects() : []);
    let supervisedProjects = allProjects.filter(p =>
        (p.advisor && advisorName && String(p.advisor).toLowerCase() === advisorName.toLowerCase()) ||
        (p.creator && advisorName && String(p.creator).toLowerCase() === advisorName.toLowerCase())
    );
    if (supervisedProjects.length === 0) {
        supervisedProjects = allProjects.filter(p => p.advisorStatus === "active" || p.isCorporate);
    }

    const allTasks = getTasks();
    const memberMap = new Map();

    supervisedProjects.forEach(proj => {
        (proj.members || []).forEach(rawM => {
            const cleanName = String(rawM).replace(/\s*\(.*\)$/, "").trim();
            const roleMatch = String(rawM).match(/\(([^)]+)\)$/);
            const roleInProj = roleMatch ? roleMatch[1] : "Geliştirici";
            if (!cleanName || (advisorName && cleanName.toLowerCase() === advisorName.toLowerCase())) return;

            if (!memberMap.has(cleanName)) {
                const base = ADVISOR_STUDENT_ANALYTICS_BASELINE[cleanName] || {
                    streakDays: 3,
                    xp: 450,
                    lastActiveLabel: "2 gün önce",
                    statusTag: "Aktif",
                    statusColor: "#38bdf8",
                    languages: [
                        { key: "javascript", name: "JavaScript", completed: 12, total: 50, miniDone: 1 },
                        { key: "sql", name: "SQL", completed: 10, total: 50, miniDone: 1 }
                    ],
                    focusTopics: ["Temel Algoritma Pratiği"]
                };
                memberMap.set(cleanName, {
                    name: cleanName,
                    projects: [],
                    tasks: [],
                    streakDays: base.streakDays,
                    xp: base.xp,
                    lastActiveLabel: base.lastActiveLabel,
                    statusTag: base.statusTag,
                    statusColor: base.statusColor,
                    languages: base.languages,
                    focusTopics: base.focusTopics
                });
            }
            const entry = memberMap.get(cleanName);
            if (!entry.projects.some(pr => pr.id === proj.id)) {
                entry.projects.push({ id: proj.id, title: proj.title, role: roleInProj });
            }
        });
    });

    const supervisedIds = new Set(supervisedProjects.map(p => p.id));
    allTasks.forEach(t => {
        if (!supervisedIds.has(t.projectId)) return;
        const assignee = String(t.assignee || t.assigneeName || "").trim();
        if (assignee && memberMap.has(assignee)) {
            memberMap.get(assignee).tasks.push({
                id: t.id,
                title: t.title,
                projectTitle: t.projectTitle || "",
                status: t.status || "todo"
            });
        }
    });

    return Array.from(memberMap.values());
}

function openAdvisorStudentPreviewModal(selectedName = null) {
    if (typeof isMentorUser === "function" && !isMentorUser()) return;
    const modal = document.getElementById("advisor-student-preview-modal");
    if (!modal) return;
    modal.classList.remove("hidden");
    renderAdvisorStudentPreview(selectedName);
}

function closeAdvisorStudentPreviewModal() {
    const modal = document.getElementById("advisor-student-preview-modal");
    if (modal) modal.classList.add("hidden");
}

function renderAdvisorStudentPreview(selectedName = null) {
    const tabsEl = document.getElementById("advisor-preview-member-tabs");
    const bodyEl = document.getElementById("advisor-preview-detail-body");
    if (!tabsEl || !bodyEl) return;

    const members = getAdvisorTeamAnalytics();
    if (members.length === 0) {
        tabsEl.innerHTML = "";
        bodyEl.innerHTML = `<div style="padding:20px; text-align:center; color:#94a3b8; font-size:13.5px;">Henüz ekibinizde ön izlenecek öğrenci bulunmuyor.</div>`;
        return;
    }

    const activeMember = members.find(m => m.name === selectedName) || members[0];
    const safe = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s || "")) : String(s || ""));

    tabsEl.innerHTML = members.map(m => {
        const isAct = m.name === activeMember.name;
        return `<button type="button" onclick="renderAdvisorStudentPreview('${safe(m.name).replace(/'/g, "\\'")}')" style="padding:7px 13px; border-radius:12px; font-size:12.5px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:6px; background:${isAct ? 'rgba(168,85,247,0.22)' : 'rgba(255,255,255,0.05)'}; border:1px solid ${isAct ? '#c084fc' : 'rgba(255,255,255,0.12)'}; color:${isAct ? '#f3e8ff' : '#cbd5e1'};">
            <i class="fa-solid fa-user-graduate" style="font-size:11px; color:${m.statusColor};"></i>
            <span>${safe(m.name)}</span>
        </button>`;
    }).join("");

    const totalCompletedLessons = activeMember.languages.reduce((s, l) => s + l.completed, 0);
    const totalCurriculumLessons = activeMember.languages.reduce((s, l) => s + l.total, 0);
    const totalMiniDone = activeMember.languages.reduce((s, l) => s + l.miniDone, 0);
    const doneTasks = activeMember.tasks.filter(t => t.status === "done" || t.status === "completed").length;
    const taskRate = activeMember.tasks.length > 0 ? Math.round((doneTasks / activeMember.tasks.length) * 100) : 100;

    const langBarsHtml = activeMember.languages.map(l => {
        const pct = Math.min(100, Math.round((l.completed / Math.max(1, l.total)) * 100));
        return `
            <div style="background:rgba(15,23,42,0.7); border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:10px 12px;">
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:12.5px; margin-bottom:6px;">
                    <strong style="color:#f8fafc;">${safe(l.name)}</strong>
                    <span style="color:#94a3b8;">${l.completed}/${l.total} ders (%${pct}) · ${l.miniDone} Mini Proje</span>
                </div>
                <div style="height:7px; background:rgba(255,255,255,0.08); border-radius:999px; overflow:hidden;">
                    <div style="height:100%; width:${pct}%; background:linear-gradient(90deg,#38bdf8,#a855f7); border-radius:999px;"></div>
                </div>
            </div>
        `;
    }).join("");

    const statusBadgeMap = {
        todo: { label: "Yapılacak", color: "#94a3b8" },
        in_progress: { label: "Devam Ediyor", color: "#38bdf8" },
        review: { label: "Yönetici İncelemesinde", color: "#fbbf24" },
        manager_approved: { label: "Danışman Onayı Bekliyor", color: "#c084fc" },
        done: { label: "Tamamlandı", color: "#34d399" },
        completed: { label: "Tamamlandı", color: "#34d399" }
    };

    const tasksHtml = activeMember.tasks.length > 0
        ? activeMember.tasks.map(t => {
            const st = statusBadgeMap[t.status] || { label: t.status, color: "#94a3b8" };
            return `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; padding:8px 10px; border-radius:9px; background:rgba(15,23,42,0.65); border:1px solid rgba(255,255,255,0.07); font-size:12.5px;">
                <div><strong style="color:#e2e8f0;">${safe(t.title)}</strong><div style="font-size:11px; color:#64748b;">${safe(t.projectTitle)}</div></div>
                <span style="font-size:11px; font-weight:700; color:${st.color}; background:rgba(255,255,255,0.06); padding:3px 9px; border-radius:999px;">${st.label}</span>
            </div>`;
        }).join("")
        : `<div style="font-size:12.5px; color:#94a3b8; padding:8px 0;">Bu öğrenciye henüz proje görevi atanmamış.</div>`;

    const focusHtml = activeMember.focusTopics.map(ft =>
        `<span style="font-size:11.5px; padding:4px 10px; border-radius:999px; background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.35); color:#fde68a;">${safe(ft)}</span>`
    ).join("");

    bodyEl.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
            <div>
                <div style="font-size:16px; font-weight:700; color:#f8fafc;">${safe(activeMember.name)}</div>
                <div style="font-size:12px; color:#94a3b8;">${activeMember.projects.map(p => `${safe(p.title)} (${safe(p.role)})`).join(" · ")}</div>
            </div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span style="font-size:11.5px; font-weight:700; color:${activeMember.statusColor}; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.14); padding:4px 10px; border-radius:999px;">
                    ${safe(activeMember.statusTag)} · Son Aktivite: ${safe(activeMember.lastActiveLabel)}
                </span>
                <button type="button" id="advisor-ai-analyze-btn" onclick="runAdvisorAiStudentAnalysis('${safe(activeMember.name).replace(/'/g, "\\'")}')" style="background:linear-gradient(135deg, rgba(168,85,247,0.28), rgba(56,189,248,0.22)); border:1px solid rgba(192,132,252,0.65); color:#f3e8ff; padding:6px 12px; border-radius:11px; font-size:12px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px;">
                    <i class="fa-solid fa-wand-magic-sparkles" style="color:#38bdf8;"></i>
                    <span>COD+ AI Öğrenci Analizi</span>
                </button>
            </div>
        </div>

        <div id="advisor-ai-analysis-result" style="margin-bottom:14px;"></div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:10px; margin-bottom:16px;">
            <div style="background:rgba(15,23,42,0.75); border:1px solid rgba(56,189,248,0.25); border-radius:12px; padding:10px 12px;">
                <div style="font-size:11px; color:#94a3b8;">Ders İlerlemesi</div>
                <div style="font-size:18px; font-weight:800; color:#38bdf8;">${totalCompletedLessons} / ${totalCurriculumLessons}</div>
            </div>
            <div style="background:rgba(15,23,42,0.75); border:1px solid rgba(192,132,252,0.25); border-radius:12px; padding:10px 12px;">
                <div style="font-size:11px; color:#94a3b8;">Mini Projeler</div>
                <div style="font-size:18px; font-weight:800; color:#d8b4fe;">${totalMiniDone} Tamamlandı</div>
            </div>
            <div style="background:rgba(15,23,42,0.75); border:1px solid rgba(52,211,153,0.25); border-radius:12px; padding:10px 12px;">
                <div style="font-size:11px; color:#94a3b8;">Proje Görev Oranı</div>
                <div style="font-size:18px; font-weight:800; color:#34d399;">%${taskRate} (${doneTasks}/${activeMember.tasks.length})</div>
            </div>
            <div style="background:rgba(15,23,42,0.75); border:1px solid rgba(251,191,36,0.25); border-radius:12px; padding:10px 12px;">
                <div style="font-size:11px; color:#94a3b8;">Seri & XP</div>
                <div style="font-size:18px; font-weight:800; color:#fbbf24;">${activeMember.streakDays} Gün · ${activeMember.xp} XP</div>
            </div>
        </div>

        <div style="margin-bottom:14px;">
            <div style="font-size:13px; font-weight:700; color:#e2e8f0; margin-bottom:8px;"><i class="fa-solid fa-book-open" style="color:#38bdf8;"></i> Dil & Müfredat Analizi</div>
            <div style="display:flex; flex-direction:column; gap:8px;">${langBarsHtml}</div>
        </div>

        <div style="margin-bottom:14px;">
            <div style="font-size:13px; font-weight:700; color:#e2e8f0; margin-bottom:8px;"><i class="fa-solid fa-bullseye" style="color:#fbbf24;"></i> Destek / Tekrar Gereken Konular</div>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">${focusHtml}</div>
        </div>

        <div>
            <div style="font-size:13px; font-weight:700; color:#e2e8f0; margin-bottom:8px;"><i class="fa-solid fa-list-check" style="color:#34d399;"></i> Proje Görev Durumu</div>
            <div style="display:flex; flex-direction:column; gap:6px;">${tasksHtml}</div>
        </div>
    `;
}

const CODPLUS_STUDENT_ANALYSIS_ENDPOINT = (
    (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'))
        ? 'http://localhost:5000/api/ai/student-analysis'
        : 'https://cod2026-socratic-ai.onrender.com/api/ai/student-analysis'
);

function buildLocalStudentAnalysisFallback(payload) {
    const name = payload.student_name || "Öğrenci";
    const langs = Array.isArray(payload.languages) ? payload.languages : [];
    const topics = Array.isArray(payload.focus_topics) && payload.focus_topics.length > 0
        ? payload.focus_topics
        : ["Temel Sözdizimi & Mantık", "Koşul/Döngü Akışı", "Veri Yapıları"];

    const rawWeights = topics.length === 1
        ? [65, 35]
        : (topics.length === 2 ? [52, 33, 15] : [45, 35, 20]);
    const topicLabels = topics.length === 1
        ? [topics[0], "Sözdizimi & Kenar Durumları"]
        : (topics.length === 2 ? [topics[0], topics[1], "Genel Sözdizimi & Test"] : topics.slice(0, 3));

    const errorBreakdown = topicLabels.map((t, idx) => ({
        topic: t,
        percentage: rawWeights[idx] || 15,
        error_count: Math.max(1, Math.round((rawWeights[idx] || 15) / 8))
    }));

    const primaryLang = langs[0] || { key: "javascript", name: "JavaScript", completed: 12, total: 50 };
    const reviewLessons = [
        { language: primaryLang.name, lesson_id: Math.max(1, primaryLang.completed - 2), title: `${primaryLang.name} Ders ${Math.max(1, primaryLang.completed - 2)} — Temel Tekrar`, reason: `${errorBreakdown[0].topic} konusunda hata oranı %${errorBreakdown[0].percentage}` },
        { language: primaryLang.name, lesson_id: Math.max(1, primaryLang.completed), title: `${primaryLang.name} Ders ${Math.max(1, primaryLang.completed)} — Uygulama Pekiştirme`, reason: "Mini proje öncesi pratik güçlendirme" }
    ];

    return {
        student_name: name,
        summary: `${name} için akademik hata kayıtları ve proje görev metrikleri incelendi. Hataların en büyük payı (%${errorBreakdown[0].percentage}) "${errorBreakdown[0].topic}" başlığında yoğunlaşıyor.`,
        error_breakdown: errorBreakdown,
        recommended_reviews: reviewLessons,
        strengths: [
            `${langs.map(l => `${l.name} (${l.completed}/${l.total})`).join(", ") || "Aktif müfredat"} alanında düzenli ilerleme`,
            `Proje görevlerinde takip edilebilir teslim performansı`
        ],
        next_action: `Öncelikle "${errorBreakdown[0].topic}" konusundaki tekrar dersini tamamlayıp ardından 1 adet seviye uyumlu akran düellosu çözmesi önerilir.`
    };
}

function renderStudentAnalysisCardHtml(data, allowDirectLessonClick = false, isFallback = false) {
    const safe = (s) => (typeof escapeHtml === "function" ? escapeHtml(String(s || "")) : String(s || ""));
    const breakdown = Array.isArray(data.error_breakdown) ? data.error_breakdown : [];
    const reviews = Array.isArray(data.recommended_reviews) ? data.recommended_reviews : [];
    const strengths = Array.isArray(data.strengths) ? data.strengths : [];

    const barsHtml = breakdown.map((item, idx) => {
        const pct = Math.max(0, Math.min(100, Number(item.percentage || 0)));
        const barColors = ["#fb7185", "#fbbf24", "#38bdf8", "#c084fc"];
        const clr = barColors[idx % barColors.length];
        return `
            <div style="margin-bottom:7px;">
                <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:3px;">
                    <span style="color:#e2e8f0; font-weight:600;">${safe(item.topic)}</span>
                    <span style="color:${clr}; font-weight:700;">%${pct}${item.error_count ? ` (${item.error_count} hata)` : ""}</span>
                </div>
                <div style="height:6px; background:rgba(255,255,255,0.08); border-radius:999px; overflow:hidden;">
                    <div style="height:100%; width:${pct}%; background:${clr}; border-radius:999px;"></div>
                </div>
            </div>
        `;
    }).join("");

    const reviewsHtml = reviews.map(r => {
        const lid = parseInt(r.lesson_id, 10) || 1;
        const actionBtn = allowDirectLessonClick
            ? `<button type="button" onclick="startLesson(${lid})" style="background:rgba(56,189,248,0.16); border:1px solid rgba(56,189,248,0.4); color:#7dd3fc; font-size:11px; padding:3px 9px; border-radius:8px; cursor:pointer; font-weight:700;">Derse Git</button>`
            : `<span style="font-size:11px; color:#7dd3fc; font-weight:600;">Ders ${lid}</span>`;
        return `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 9px; border-radius:8px; background:rgba(15,23,42,0.72); border:1px solid rgba(56,189,248,0.18); font-size:12px;">
            <div><strong style="color:#f8fafc;">${safe(r.title)}</strong><div style="font-size:11px; color:#94a3b8;">${safe(r.reason || "")}</div></div>
            ${actionBtn}
        </div>`;
    }).join("");

    return `
        <div style="background:linear-gradient(145deg, rgba(30,41,59,0.88), rgba(15,23,42,0.95)); border:1px solid rgba(192,132,252,0.4); border-radius:14px; padding:14px 16px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
                <strong style="color:#f3e8ff; font-size:13.5px;"><i class="fa-solid fa-wand-magic-sparkles" style="color:#38bdf8;"></i> COD+ AI Analiz Raporu · ${safe(data.student_name || "")}</strong>
                <span style="font-size:10.5px; color:#94a3b8; background:rgba(255,255,255,0.06); padding:2px 8px; border-radius:999px;">${isFallback ? "Yerel Analiz Motoru" : "Canlı COD+ AI"}</span>
            </div>
            <p style="margin:0 0 10px; font-size:12.5px; color:#cbd5e1; line-height:1.55;">${safe(data.summary)}</p>
            <div style="margin-bottom:10px;">
                <div style="font-size:11.5px; font-weight:700; color:#fb7185; margin-bottom:6px;">Konu Bazlı Hata Dağılımı (%)</div>
                ${barsHtml}
            </div>
            <div style="margin-bottom:10px;">
                <div style="font-size:11.5px; font-weight:700; color:#38bdf8; margin-bottom:6px;">Tekrar Edilmesi Gereken Dersler</div>
                <div style="display:flex; flex-direction:column; gap:6px;">${reviewsHtml}</div>
            </div>
            ${strengths.length ? `<div style="margin-bottom:8px; font-size:12px; color:#a7f3d0;"><strong>Güçlü Yönler:</strong> ${strengths.map(safe).join(" · ")}</div>` : ""}
            ${data.next_action ? `<div style="padding:7px 10px; border-radius:8px; background:rgba(16,185,129,0.12); border:1px solid rgba(52,211,153,0.3); font-size:12px; color:#a7f3d0;"><strong>Önerilen Aksiyon:</strong> ${safe(data.next_action)}</div>` : ""}
        </div>
    `;
}

async function fetchCodPlusStudentAnalysis(payload) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 16000) : null;
    try {
        const res = await fetch(CODPLUS_STUDENT_ANALYSIS_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-codplus-user-email": (userProfile && userProfile.email) || "kullanici@codplus.com"
            },
            body: JSON.stringify(payload),
            signal: ctrl ? ctrl.signal : undefined
        });
        if (timer) clearTimeout(timer);
        if (res.ok) {
            const json = await res.json();
            if (json && (json.data || json.error_breakdown)) {
                return { data: json.data || json, isFallback: Boolean(json.fallback) };
            }
        }
    } catch {
        if (timer) clearTimeout(timer);
    }
    return { data: buildLocalStudentAnalysisFallback(payload), isFallback: true };
}

async function runAdvisorAiStudentAnalysis(memberName) {
    if (typeof isMentorUser === "function" && !isMentorUser()) return;
    const box = document.getElementById("advisor-ai-analysis-result");
    if (!box) return;
    const members = getAdvisorTeamAnalytics();
    const member = members.find(m => m.name === memberName) || members[0];
    if (!member) return;

    box.innerHTML = `<div style="padding:12px; border-radius:12px; background:rgba(168,85,247,0.1); border:1px solid rgba(192,132,252,0.35); color:#e9d5ff; font-size:12.5px;"><i class="fa-solid fa-spinner fa-spin"></i> COD+ AI, <strong>${escapeHtml(member.name)}</strong> için ders ve proje analizini hesaplıyor...</div>`;

    // Yalnızca akademik/proje verisi gönderilir; özel mesajlar ve AI sohbetleri kesinlikle gönderilmez.
    const payload = {
        scope: "advisor_student_preview",
        student_name: member.name,
        languages: member.languages,
        focus_topics: member.focusTopics,
        streak_days: member.streakDays,
        xp: member.xp,
        tasks: member.tasks
    };
    const result = await fetchCodPlusStudentAnalysis(payload);
    box.innerHTML = renderStudentAnalysisCardHtml(result.data, false, result.isFallback);
}

async function runCodPlusGeneralSelfAnalysis() {
    const widget = document.getElementById("codplus-ai-widget");
    if (widget && widget.classList.contains("hidden") && typeof toggleCodPlusAiWidget === "function") {
        toggleCodPlusAiWidget();
    }
    const stream = document.getElementById("codplus-ai-chat-stream");
    if (!stream) return;

    const uMsg = document.createElement("div");
    uMsg.className = "ai-msg ai-msg-user";
    uMsg.innerText = "Genel kullanıcı analizimi ve hata yüzdelerimi göster";
    stream.appendChild(uMsg);

    const loadId = "self-analysis-load-" + Date.now();
    const lEl = document.createElement("div");
    lEl.className = "ai-msg ai-msg-bot";
    lEl.id = loadId;
    lEl.innerHTML = `<span style="color:#6ee7b7;"><i class="fa-solid fa-spinner fa-spin"></i> COD+ AI genel hata dağılımını ve tekrar derslerini hesaplıyor...</span>`;
    stream.appendChild(lEl);
    stream.scrollTop = stream.scrollHeight;

    const langKey = (typeof getLanguageKey === "function")
        ? getLanguageKey((typeof selectedLang !== "undefined" && selectedLang) || (userProfile && userProfile.selectedLanguage) || "javascript")
        : "javascript";
    const totalInLang = (typeof courseDataByLang !== "undefined" && courseDataByLang[langKey]) ? courseDataByLang[langKey].length : 50;
    const curLvl = Math.max(1, Number((typeof unlockedLevel !== "undefined" && unlockedLevel) || 1));
    const weaknesses = (typeof studentWeaknesses !== "undefined" && Array.isArray(studentWeaknesses))
        ? studentWeaknesses.map(w => typeof w === "string" ? w : (w.lesson_title || w.topic || "")).filter(Boolean).slice(0, 4)
        : [];

    const payload = {
        scope: "student_self_analysis",
        student_name: (userProfile && userProfile.name) || "Öğrenci",
        languages: [{ key: langKey, name: langKey.toUpperCase(), completed: Math.min(curLvl, totalInLang), total: totalInLang, miniDone: Math.floor(curLvl / 10) }],
        focus_topics: weaknesses,
        streak_days: Number((typeof userStreak !== "undefined" && userStreak) || 1),
        xp: Number((typeof userXp !== "undefined" && userXp) || 0),
        tasks: []
    };

    const result = await fetchCodPlusStudentAnalysis(payload);
    const oldL = document.getElementById(loadId);
    if (oldL) oldL.remove();

    const botEl = document.createElement("div");
    botEl.className = "ai-msg ai-msg-bot";
    botEl.innerHTML = renderStudentAnalysisCardHtml(result.data, true, result.isFallback);
    stream.appendChild(botEl);
    stream.scrollTop = stream.scrollHeight;
}

function getTaskProject(task) {
    return getProjects().find(p => p.id === task.projectId) || null;
}

// Proje Yöneticisi: ilk onayı verir. Danışman rolündeki hesap yönetici olarak işlem yapamaz.
function isProjectManagerOf(task) {
    if (userProfile.role === 'danisman') return false;
    const p = getTaskProject(task);
    return !!p && p.manager === (userProfile.username || 'Deniz Kaya');
}

function saveTasks(tasks) {
    localStorage.setItem("codplus_project_tasks", JSON.stringify(tasks));
    renderTasks();
}

let currentTaskFilter = 'all';

function filterTasks(status) {
    currentTaskFilter = status;
    const buttons = document.querySelectorAll(".task-filter-btn");
    buttons.forEach(b => {
        if (b.getAttribute("data-task-filter") === status) b.classList.add("active");
        else b.classList.remove("active");
    });
    renderTasks();
}

function filterTasksByProject() {
    renderTasks();
}

function openProjectTasks(projId) {
    switchView('tasks');
    const select = document.getElementById("tasks-project-filter");
    if (select) {
        select.value = projId;
        renderTasks();
    }
}

function renderTasks() {
    const grid = document.getElementById("tasks-board-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const tasks = getTasks();
    const projects = getProjects();
    const projSelect = document.getElementById("tasks-project-filter");
    const selectedProjId = projSelect ? projSelect.value : 'all';

    // Proje dropdown'ını güncelle
    if (projSelect && projSelect.options.length <= 1) {
        projSelect.innerHTML = `<option value="all">Tüm Projelerim</option>` + 
            projects.map(p => `<option value="${p.id}">${escapeHtml(p.title)}</option>`).join('');
        if (selectedProjId !== 'all') projSelect.value = selectedProjId;
    }

    // Bekleyen işlem sayıları (yönetici incelemesi / danışman tamamlaması)
    const reviewCount = tasks.filter(t => t.status === 'review').length;
    const advisorWaitCount = tasks.filter(t => t.status === 'manager_approved').length;
    const countEl = document.getElementById("task-count-review");
    if (countEl) countEl.innerText = reviewCount;
    const advisorCountEl = document.getElementById("task-count-manager");
    if (advisorCountEl) advisorCountEl.innerText = advisorWaitCount;

    const navTasksBadge = document.getElementById("tasks-nav-badge");
    if (navTasksBadge) {
        const pending = (userProfile.role === 'danisman') ? (advisorWaitCount + reviewCount) : reviewCount;
        navTasksBadge.style.display = pending > 0 ? "block" : "none";
    }

    const filtered = tasks.filter(t => {
        const matchesProj = (selectedProjId === 'all' || t.projectId === selectedProjId);
        const matchesStatus = (currentTaskFilter === 'all' || t.status === currentTaskFilter);
        return matchesProj && matchesStatus;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align:center; padding:40px; background:rgba(15,23,42,0.4); border-radius:18px; border:1px dashed var(--glass-border);">
                <i class="fa-solid fa-list-check" style="font-size:36px; color:#64748b; margin-bottom:10px;"></i>
                <p style="color:#94a3b8; font-size:14px; margin:0;">Bu kritere uygun görev bulunamadı. Yeni bir görev atayarak ekibinize sprint başlatabilirsiniz!</p>
            </div>
        `;
        return;
    }

    const statusMeta = {
        todo: { label: "Yapılacak", cls: "status-todo", icon: "fa-regular fa-clock" },
        in_progress: { label: "Geliştiriliyor", cls: "status-in_progress", icon: "fa-solid fa-spinner fa-spin" },
        review: { label: "Yönetici İncelemesinde", cls: "status-review", icon: "fa-solid fa-hourglass-half" },
        manager_approved: { label: "Yönetici Onayladı · Danışman Bekliyor", cls: "status-review", icon: "fa-solid fa-user-check" },
        completed: { label: "Tamamlandı", cls: "status-completed", icon: "fa-solid fa-circle-check" }
    };

    const isMentor = (userProfile.role === 'danisman');
    const myName = (userProfile.username || 'Deniz Kaya').toLowerCase();

    filtered.forEach(task => {
        const meta = statusMeta[task.status] || statusMeta.todo;
        const card = document.createElement("div");
        card.className = "task-card";

        let actionBtnHtml = '';
        if (task.status === 'review') {
            if (isProjectManagerOf(task)) {
                actionBtnHtml = `
                    <button type="button" onclick="openReviewTaskModal('${task.id}')" style="width:100%; padding:9px; background:linear-gradient(135deg, #f59e0b, #d97706); border:none; color:white; border-radius:12px; font-weight:700; font-size:13px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px;">
                        <i class="fa-solid fa-code-compare"></i> Proje Yöneticisi İncelemesi (Onayla & Danışmana İlet)
                    </button>
                `;
            } else if (isMentor) {
                actionBtnHtml = `
                    <button type="button" onclick="openReviewTaskModal('${task.id}')" style="width:100%; padding:9px; background:rgba(168,85,247,0.15); border:1px solid #a855f7; color:#c084fc; border-radius:12px; font-weight:700; font-size:13px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px;">
                        <i class="fa-solid fa-eye"></i> Danışman Gözetimi (Ekip Teslimini & Kodu İncele)
                    </button>
                `;
            } else {
                actionBtnHtml = `<div style="font-size:12px; color:#f59e0b; display:flex; align-items:center; gap:6px; font-weight:600;"><i class="fa-solid fa-hourglass-half"></i> Proje yöneticisinin incelemesi bekleniyor (Danışman gözetiminde)</div>`;
            }
        } else if (task.status === 'manager_approved') {
            if (isMentor) {
                actionBtnHtml = `
                    <button type="button" onclick="openReviewTaskModal('${task.id}')" style="width:100%; padding:9px; background:linear-gradient(135deg, #10b981, #059669); border:none; color:white; border-radius:12px; font-weight:700; font-size:13px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px;">
                        <i class="fa-solid fa-flag-checkered"></i> Danışman Onayı: Görevi Tamamla (+50 XP)
                    </button>
                `;
            } else {
                actionBtnHtml = `<div style="font-size:12px; color:#a78bfa; display:flex; align-items:center; gap:6px; font-weight:600;"><i class="fa-solid fa-user-check"></i> Proje yöneticisi onayladı · Danışmanın tamamlaması bekleniyor</div>`;
            }
        } else if (task.status === 'in_progress' || task.status === 'todo') {
            actionBtnHtml = `
                <button type="button" onclick="openSubmitTaskModal('${task.id}')" style="width:100%; padding:9px; background:rgba(16,185,129,0.15); border:1px solid #10b981; color:#10b981; border-radius:12px; font-weight:600; font-size:13px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px;">
                    <i class="fa-solid fa-paper-plane"></i> Tamamlandı Olarak İşaretle & Onaya Gönder
                </button>
            `;
        } else if (task.status === 'completed') {
            actionBtnHtml = `
                <div style="font-size:12px; color:#10b981; display:flex; align-items:center; gap:6px; font-weight:600;">
                    <i class="fa-solid fa-circle-check"></i> Proje Yöneticisi Onayladı & Danışman Tamamladı (+50 XP)
                </div>
            `;
        }

        card.innerHTML = `
            <div>
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
                    <span class="task-status-badge ${meta.cls}">
                        <i class="${meta.icon}"></i> ${meta.label}
                    </span>
                    <span style="font-size:11px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); color:#cbd5e1; padding:2px 8px; border-radius:6px;">
                        ${escapeHtml(task.tech)}
                    </span>
                </div>
                <h4 style="font-size:15.5px; color:#f8fafc; font-weight:700; margin:0 0 6px 0;">${escapeHtml(task.title)}</h4>
                <div style="font-size:12px; color:#38bdf8; margin-bottom:10px;">
                    <i class="fa-solid fa-diagram-project"></i> ${escapeHtml(task.projectTitle)}
                </div>
                <p style="font-size:12.5px; color:#cbd5e1; line-height:1.5; margin-bottom:12px;">
                    ${escapeHtml(task.desc)}
                </p>
                <div style="font-size:12px; color:#94a3b8; margin-bottom:14px; background:rgba(30,41,59,0.5); padding:8px 10px; border-radius:10px;">
                    <i class="fa-solid fa-user-gear" style="color:#64748b;"></i> Atanan Üye: <strong style="color:#f1f5f9;">${escapeHtml(task.assignee)}</strong>
                </div>

                ${(task.commitUrl || task.previewUrl) ? `
                    <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px;">
                        ${task.commitUrl && sanitizeExternalUrl(task.commitUrl) ? `<a href="${escapeHtml(sanitizeExternalUrl(task.commitUrl))}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px; padding:4px 9px; border-radius:8px; background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.35); color:#7dd3fc; text-decoration:none; font-weight:600; display:inline-flex; align-items:center; gap:5px;"><i class="fa-brands fa-github"></i> Commit / PR ↗</a>` : ''}
                        ${task.previewUrl && sanitizeExternalUrl(task.previewUrl) ? `<a href="${escapeHtml(sanitizeExternalUrl(task.previewUrl))}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px; padding:4px 9px; border-radius:8px; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.35); color:#6ee7b7; text-decoration:none; font-weight:600; display:inline-flex; align-items:center; gap:5px;"><i class="fa-solid fa-display"></i> Canlı Önizleme ↗</a>` : ''}
                    </div>
                ` : ''}

                ${task.mentorFeedback ? `
                    <div style="font-size:11.5px; background:rgba(167,139,250,0.08); border-left:3px solid #a78bfa; padding:6px 10px; margin-bottom:12px; color:#e2e8f0; border-radius:0 8px 8px 0;">
                        <strong style="color:#a78bfa;">👨‍🏫 Danışman Notu:</strong> ${escapeHtml(task.mentorFeedback)}
                    </div>
                ` : ''}

                ${(task.managerApprovedBy && task.status === 'completed') ? `
                    <div style="font-size:11.5px; background:rgba(245,158,11,0.08); border-left:3px solid #f59e0b; padding:6px 10px; margin-bottom:12px; color:#e2e8f0; border-radius:0 8px 8px 0;">
                        <strong style="color:#f59e0b;">✔ Proje Yöneticisi Onayladı:</strong> ${escapeHtml(task.managerApprovedBy)}${task.managerFeedback ? ' — ' + escapeHtml(task.managerFeedback) : ''}
                    </div>
                ` : ''}
            </div>

            <div style="border-top:1px solid var(--glass-border); padding-top:12px; margin-top:8px; display:flex; flex-direction:column; gap:7px;">
                ${actionBtnHtml}
                <button type="button" onclick="openProjectWorkspacePreview('${task.projectId}')" style="width:100%; padding:7px 10px; background:rgba(14,165,233,0.1); border:1px solid rgba(56,189,248,0.3); color:#7dd3fc; border-radius:10px; font-weight:600; font-size:12px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px;">
                    <i class="fa-brands fa-github"></i> Proje Kodlarını &amp; Sistemi Görüntüle
                </button>
            </div>
        `;

        grid.appendChild(card);
    });
}

function openAssignTaskModal(preSelectedProjId = null) {
    const modal = document.getElementById("assign-task-modal");
    if (!modal) return;

    const projSelect = document.getElementById("task-modal-project");
    // Görev atama: danışman tüm projelerde, proje yöneticisi ise kendi projelerinde görev atayabilir
    const me = (userProfile.username || 'Deniz Kaya');
    const projects = getProjects().filter(p => userProfile.role === 'danisman' || p.manager === me || p.creator === me);
    if (projects.length === 0) {
        alert("Görev atamak için bir projenin Proje Yöneticisi veya Danışmanı olmalısınız.");
        return;
    }
    projSelect.innerHTML = projects.map(p => `
        <option value="${p.id}" ${p.id === preSelectedProjId ? 'selected' : ''}>${escapeHtml(p.title)}</option>
    `).join('');

    updateTaskAssigneeDropdown();
    modal.classList.remove("hidden");
}

function closeAssignTaskModal() {
    const modal = document.getElementById("assign-task-modal");
    if (modal) modal.classList.add("hidden");
}

function updateTaskAssigneeDropdown() {
    const projSelect = document.getElementById("task-modal-project");
    const assigneeSelect = document.getElementById("task-modal-assignee");
    if (!projSelect || !assigneeSelect) return;

    const projects = getProjects();
    const proj = projects.find(p => p.id === projSelect.value);
    if (!proj || !proj.members || proj.members.length === 0) {
        assigneeSelect.innerHTML = `<option value="Ahmet Yılmaz">Ahmet Yılmaz (Frontend)</option>`;
        return;
    }

    // Danışman görev almaz; Proje Yöneticisi ve ekip üyelerine görev atanabilir
    const assignable = proj.members.filter(m => !/\(Danışman\)/.test(m));
    const managerOpts = assignable.filter(m => /\(Proje Yöneticisi\)/.test(m));
    const memberOpts = assignable.filter(m => !/\(Proje Yöneticisi\)/.test(m));
    const opt = m => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`;
    assigneeSelect.innerHTML =
        (managerOpts.length ? `<optgroup label="Proje Yöneticisi">${managerOpts.map(opt).join('')}</optgroup>` : '') +
        (memberOpts.length ? `<optgroup label="Ekip Üyeleri">${memberOpts.map(opt).join('')}</optgroup>` : '');
}

function submitNewTask() {
    const projId = document.getElementById("task-modal-project").value;
    const title = document.getElementById("task-modal-title").value.trim();
    const assignee = document.getElementById("task-modal-assignee").value;
    const tech = document.getElementById("task-modal-tech").value;
    const desc = document.getElementById("task-modal-desc").value.trim();

    const projects = getProjects();
    const proj = projects.find(p => p.id === projId);

    const newTask = {
        id: "task_" + Date.now(),
        projectId: projId,
        projectTitle: proj ? proj.title : "Genel Proje",
        title: title,
        desc: desc,
        assignee: assignee,
        tech: tech,
        status: "in_progress",
        submissionNote: "",
        codeSnippet: "",
        mentorFeedback: ""
    };

    const tasks = getTasks();
    tasks.unshift(newTask);
    saveTasks(tasks);

    if (typeof recordMentorEvent === "function") {
        recordMentorEvent("task_assigned", {
            project_id: projId,
            project_title: newTask.projectTitle,
            task_id: newTask.id,
            task_title: title,
            assignee: assignee,
            tech: tech,
            feedback: desc
        });
    }

    closeAssignTaskModal();
    alert(`📋 "${title}" görevi başarıyla oluşturuldu ve ${assignee} adlı üyeye atandı!`);
}

let taskAutosaveTimer = null;
function handleTaskCodeInput(el) {
    const taskId = document.getElementById("submit-task-id") ? document.getElementById("submit-task-id").value : null;
    if (!taskId) return;

    if (taskAutosaveTimer) clearTimeout(taskAutosaveTimer);
    taskAutosaveTimer = setTimeout(() => {
        try {
            localStorage.setItem("codplus_task_draft_" + taskId, el.value);
            const noteInput = document.getElementById("submit-task-note");
            if (noteInput) {
                localStorage.setItem("codplus_task_note_draft_" + taskId, noteInput.value);
            }
            const indicator = document.getElementById("task-code-autosave-indicator");
            if (indicator) {
                indicator.style.display = "inline-flex";
                const now = new Date();
                const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0') + ':' + now.getSeconds().toString().padStart(2, '0');
                indicator.innerHTML = `<i class="fa-solid fa-cloud-arrow-up"></i> Otomatik Kaydedildi (${timeStr})`;
            }
        } catch(e) {}
    }, 350);
}

function openSubmitTaskModal(taskId) {
    const tasks = getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const modal = document.getElementById("submit-task-modal");
    if (!modal) return;

    document.getElementById("submit-task-id").value = taskId;
    document.getElementById("submit-task-title").innerText = task.title;
    document.getElementById("submit-task-desc").innerText = task.desc;
    
    // Kayıtlı taslağı veya var olan kodu yükle
    const savedCode = localStorage.getItem("codplus_task_draft_" + taskId) || task.codeSnippet || "";
    const savedNote = localStorage.getItem("codplus_task_note_draft_" + taskId) || task.submissionNote || "";

    const noteEl = document.getElementById("submit-task-note");
    const codeEl = document.getElementById("submit-task-code");
    const commitEl = document.getElementById("submit-task-commit-url");
    const previewEl = document.getElementById("submit-task-preview-url");
    if (noteEl) noteEl.value = savedNote;
    if (codeEl) codeEl.value = savedCode;
    if (commitEl) commitEl.value = task.commitUrl || "";
    if (previewEl) previewEl.value = task.previewUrl || "";

    const aiBox = document.getElementById("submit-task-ai-annotations");
    if (aiBox) {
        aiBox.style.display = "none";
        aiBox.innerHTML = "";
    }

    const indicator = document.getElementById("task-code-autosave-indicator");
    if (indicator) {
        indicator.style.display = savedCode ? "inline-flex" : "none";
        if (savedCode) indicator.innerHTML = `<i class="fa-solid fa-cloud-arrow-up"></i> Taslak Yüklendi (Otomatik Saklı)`;
    }

    modal.classList.remove("hidden");

    // Akıllı Kod Tamamlama (IntelliSense) motorunu bağla
    if (codeEl) {
        setupVsCodeAutocomplete(codeEl, () => (task.tech || 'javascript').toLowerCase());
    }
}

function closeSubmitTaskModal() {
    const modal = document.getElementById("submit-task-modal");
    if (modal) modal.classList.add("hidden");
}

function generateAiLineAnnotationForSubmit() {
    const codeEl = document.getElementById("submit-task-code");
    const aiBox = document.getElementById("submit-task-ai-annotations");
    if (!codeEl || !aiBox) return;

    const code = codeEl.value.trim();
    if (!code) {
        alert("Lütfen önce kod alanına açıklanmasını istediğiniz birkaç satır kod yazın.");
        return;
    }

    const taskId = document.getElementById("submit-task-id").value;
    const task = getTasks().find(t => t.id === taskId);
    const lang = task ? (task.tech || 'javascript') : 'javascript';

    aiBox.style.display = "block";
    aiBox.innerHTML = `<div style="text-align:center; padding:12px; color:#38bdf8;"><i class="fa-solid fa-spinner fa-spin"></i> Yapay zeka kod satırlarını inceliyor...</div>`;

    setTimeout(() => {
        aiBox.innerHTML = analyzeCodeLineByLine(code, lang);
    }, 350);
}

function confirmSubmitTaskForReview() {
    const taskId = document.getElementById("submit-task-id").value;
    const note = document.getElementById("submit-task-note").value.trim();
    const code = document.getElementById("submit-task-code").value.trim();
    const commitUrl = (document.getElementById("submit-task-commit-url") ? document.getElementById("submit-task-commit-url").value.trim() : "");
    const previewUrl = (document.getElementById("submit-task-preview-url") ? document.getElementById("submit-task-preview-url").value.trim() : "");

    const tasks = getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    task.status = "review";
    task.submissionNote = note;
    task.codeSnippet = code;
    if (commitUrl) task.commitUrl = commitUrl;
    if (previewUrl) task.previewUrl = previewUrl;

    // Taslağı temizle (artık kesin kayıt oldu)
    try {
        localStorage.removeItem("codplus_task_draft_" + taskId);
        localStorage.removeItem("codplus_task_note_draft_" + taskId);
    } catch(e) {}

    saveTasks(tasks);
    closeSubmitTaskModal();
    renderTasks();
    alert(`🚀 Göreviniz ve kodlarınız proje yöneticisi incelemesine iletildi! Proje yöneticisi onayladıktan sonra danışman görevi tamamlayacaktır (Danışmanınız şeffaf gözetim ile kodlarınızı dilediği an görüntüleyebilir).`);
}

function openReviewTaskModal(taskId) {
    const tasks = getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const modal = document.getElementById("review-task-modal");
    if (!modal) return;

    document.getElementById("review-task-id").value = taskId;
    document.getElementById("review-task-title").innerText = task.title;
    document.getElementById("review-task-author").innerText = `Üye: ${task.assignee}`;
    document.getElementById("review-task-desc").innerText = task.desc;
    document.getElementById("review-task-note").innerText = task.submissionNote || "Not eklenmedi.";
    document.getElementById("review-task-code-preview").innerText = task.codeSnippet || "// Kod bloğu eklenmedi.";
    document.getElementById("review-mentor-feedback").value = "";

    const isManager = isProjectManagerOf(task);
    const isDanisman = (userProfile.role === 'danisman');

    // Aşama tespiti:
    // 1) task.status === 'review': Önce Proje Yöneticisi inceler & onaylar. Danışman ise yönetici onaylamasa bile tüm kodları görebilir (şeffaf gözetim).
    // 2) task.status === 'manager_approved': Proje yöneticisi onayladıktan sonra Danışman nihai kontrolü yapıp tamamlar.
    let stage = '';
    if (task.status === 'review') {
        if (isDanisman) {
            stage = 'advisor_preview';
        } else if (isManager) {
            stage = 'manager_review';
        } else {
            alert("Bu görevi bu aşamada yalnızca projenin Yöneticisi onaylayabilir veya Danışmanı gözlemleyebilir.");
            return;
        }
    } else if (task.status === 'manager_approved') {
        if (isDanisman) {
            stage = 'advisor_final';
        } else if (isManager) {
            stage = 'manager_view_final';
        } else {
            alert("Bu görev Proje Yöneticisi tarafından onaylandı, şu anda Danışmanın nihai tamamlaması beklenmektedir.");
            return;
        }
    } else {
        stage = 'view_only';
    }

    modal.dataset.stage = stage;
    const titleEl = document.getElementById("review-modal-title");
    const approveEl = document.getElementById("review-approve-label");
    const approveBtn = approveEl ? approveEl.closest("button") : null;
    const reviseBtn = modal.querySelector("button[onclick='confirmTaskRevision()']");
    const mBox = document.getElementById("review-manager-box");

    if (mBox) {
        if (stage === 'advisor_preview') {
            mBox.style.display = "block";
            mBox.style.background = "rgba(168,85,247,0.1)";
            mBox.style.borderLeft = "3px solid #a855f7";
            mBox.innerHTML = `👁️ <strong>Danışman Şeffaf Gözetim Modu:</strong> Proje yöneticisi henüz nihai onay vermedi; ancak şeffaflık ilkesi gereği ekip üyesinin yüklediği tüm kodları, açıklamaları ve yapay zeka analizini anlık olarak görüntüleyebilirsiniz.`;
        } else if (stage === 'manager_review') {
            mBox.style.display = "block";
            mBox.style.background = "rgba(245,158,11,0.08)";
            mBox.style.borderLeft = "3px solid #f59e0b";
            mBox.innerHTML = `📋 <strong>Proje Yöneticisi İncelemesi:</strong> Ekip üyesinin kodunu ve notunu inceleyip onayladığınızda görev Danışman nihai tamamlama aşamasına iletilecektir.`;
        } else if (stage === 'advisor_final') {
            mBox.style.display = "block";
            mBox.style.background = "rgba(16,185,129,0.08)";
            mBox.style.borderLeft = "3px solid #10b981";
            mBox.innerHTML = `✔ <strong>Proje Yöneticisi Onayladı:</strong> ${escapeHtml(task.managerApprovedBy || 'Proje Yöneticisi')}${task.managerFeedback ? ' — <em>' + escapeHtml(task.managerFeedback) + '</em>' : ''}`;
        } else if (stage === 'manager_view_final') {
            mBox.style.display = "block";
            mBox.style.background = "rgba(56,189,248,0.08)";
            mBox.style.borderLeft = "3px solid #38bdf8";
            mBox.innerHTML = `⏳ <strong>Danışman Tamamlaması Bekleniyor:</strong> Görevi proje yöneticisi olarak onayladınız. Şu anda Danışmanın nihai kontrolü ve görevi tamamlaması bekleniyor.`;
        } else {
            mBox.style.display = "none";
        }
    }

    if (titleEl) {
        if (stage === 'advisor_preview') titleEl.innerText = "Danışman Şeffaf Gözetimi (Ekip Teslimi & Kod)";
        else if (stage === 'manager_review') titleEl.innerText = "Proje Yöneticisi Görev İncelemesi & Onayı";
        else if (stage === 'advisor_final') titleEl.innerText = "Danışman Nihai Kontrolü (Teacher-in-the-Loop)";
        else titleEl.innerText = "Görev & Kod Teslim İncelemesi";
    }

    if (approveEl && approveBtn) {
        if (stage === 'advisor_preview') {
            approveEl.innerText = "Danışman Tavsiyesi Kaydet (Gözetim Notu)";
            approveBtn.style.display = "inline-flex";
            approveBtn.style.background = "linear-gradient(135deg, #a855f7, #7c3aed)";
            if (reviseBtn) reviseBtn.style.display = "inline-flex";
        } else if (stage === 'manager_review') {
            approveEl.innerText = "Onayla & Danışmana İlet";
            approveBtn.style.display = "inline-flex";
            approveBtn.style.background = "linear-gradient(135deg, #f59e0b, #d97706)";
            if (reviseBtn) reviseBtn.style.display = "inline-flex";
        } else if (stage === 'advisor_final') {
            approveEl.innerText = "Danışman Onayı: Görevi Tamamla (+50 XP)";
            approveBtn.style.display = "inline-flex";
            approveBtn.style.background = "linear-gradient(135deg, #10b981, #059669)";
            if (reviseBtn) reviseBtn.style.display = "inline-flex";
        } else {
            approveBtn.style.display = "none";
            if (reviseBtn) reviseBtn.style.display = "none";
        }
    }

    modal.classList.remove("hidden");

    // Mentör inceleme ekranı açıldığında otomatik satır analizini çalıştır
    triggerReviewAiAnnotation();
}

function closeReviewTaskModal() {
    const modal = document.getElementById("review-task-modal");
    if (modal) modal.classList.add("hidden");
}

function triggerReviewAiAnnotation() {
    const taskId = document.getElementById("review-task-id").value;
    const task = getTasks().find(t => t.id === taskId);
    const aiBox = document.getElementById("review-task-ai-annotations");
    if (!aiBox) return;

    const code = task && task.codeSnippet ? task.codeSnippet : "";
    if (!code) {
        aiBox.style.display = "none";
        return;
    }

    aiBox.style.display = "block";
    aiBox.innerHTML = analyzeCodeLineByLine(code, (task.tech || 'javascript').toLowerCase());
}

function confirmTaskApproval() {
    const taskId = document.getElementById("review-task-id").value;
    const feedback = document.getElementById("review-mentor-feedback").value.trim();

    const tasks = getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const modal = document.getElementById("review-task-modal");
    const stage = modal ? modal.dataset.stage : '';

    if (task.status === "review") {
        if (stage === 'advisor_preview' || userProfile.role === 'danisman') {
            // Danışman henüz yönetici onaylamadan gözetim yapıp not ekleyebilir
            if (feedback) {
                task.mentorFeedback = feedback;
                learnMentorAdvice(task.title, feedback);
            }
            if (typeof recordMentorEvent === "function") {
                recordMentorEvent("advisor_supervision_note", {
                    project_id: task.projectId,
                    project_title: task.projectTitle,
                    task_id: task.id,
                    task_title: task.title,
                    assignee: task.assignee,
                    tech: task.tech,
                    feedback: feedback || "(Gözetim incelemesi)",
                    metadata: { stage: "advisor_preview" }
                });
            }
            saveTasks(tasks);
            closeReviewTaskModal();
            renderTasks();
            alert(`👁️ Danışman gözetim notunuz kaydedildi! Görev Proje Yöneticisi tarafından onaylandıktan sonra görevi nihai olarak tamamlayabilirsiniz.`);
            return;
        }

        // 1. Aşama: Proje Yöneticisi inceler ve onaylar -> manager_approved
        task.status = "manager_approved";
        task.managerApprovedBy = (userProfile.username || 'Deniz Kaya') + ' (Proje Yöneticisi)';
        task.managerFeedback = feedback || "Proje yöneticisi tarafından incelendi ve onaylandı.";

        if (typeof recordMentorEvent === "function") {
            recordMentorEvent("manager_task_approved", {
                project_id: task.projectId,
                project_title: task.projectTitle,
                task_id: task.id,
                task_title: task.title,
                assignee: task.assignee,
                tech: task.tech,
                feedback: task.managerFeedback,
                metadata: { stage: "manager_review" }
            });
        }

        saveTasks(tasks);
        closeReviewTaskModal();
        renderTasks();
        alert(`✔ Görev proje yöneticisi olarak onaylandı ve danışmanın nihai tamamlama kontrolüne iletildi!`);
        return;
    }

    if (task.status === "manager_approved") {
        if (userProfile.role !== 'danisman') {
            alert("Yönetici tarafından onaylanmış görevleri yalnızca projenin Danışmanı nihai olarak tamamlayabilir.");
            return;
        }

        // 2. Aşama: Danışman tamamlar -> completed
        task.status = "completed";
        task.advisorApprovedBy = (userProfile.username || 'Danışman') + ' (Danışman)';
        task.mentorFeedback = feedback || "Danışman nihai kontrolü tamamlandı, görev başarıyla onaylandı.";
        learnMentorAdvice(task.title, task.mentorFeedback);

        if (typeof recordMentorEvent === "function") {
            recordMentorEvent("advisor_task_approved", {
                project_id: task.projectId,
                project_title: task.projectTitle,
                task_id: task.id,
                task_title: task.title,
                assignee: task.assignee,
                tech: task.tech,
                feedback: task.mentorFeedback,
                metadata: { stage: "advisor_final", xp_awarded: 50 }
            });
        }

        saveTasks(tasks);
        closeReviewTaskModal();
        renderTasks();
        alert(`🎉 Görev danışman tarafından onaylandı ve başarıyla tamamlandı! Ekip üyesine +50 XP iletildi.`);
        return;
    }
}

function confirmTaskRevision() {
    const taskId = document.getElementById("review-task-id").value;
    const feedback = document.getElementById("review-mentor-feedback").value.trim();
    if (!feedback) {
        alert("Lütfen üyenin düzeltmesi gereken konuları belirten bir geri bildirim notu yazın.");
        return;
    }

    const tasks = getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    task.status = "in_progress";
    const authorRole = (userProfile.role === 'danisman') ? 'Danışman' : 'Proje Yöneticisi';
    task.mentorFeedback = `🔄 Revize İsteği (${authorRole}): ${feedback}`;

    if (userProfile.role === 'danisman') {
        learnMentorAdvice(task.title, feedback);
    }

    if (typeof recordMentorEvent === "function") {
        recordMentorEvent("task_revision_requested", {
            project_id: task.projectId,
            project_title: task.projectTitle,
            task_id: task.id,
            task_title: task.title,
            assignee: task.assignee,
            tech: task.tech,
            feedback: feedback,
            metadata: { author_role: authorRole }
        });
    }

    saveTasks(tasks);
    closeReviewTaskModal();
    renderTasks();
    alert(`📨 Revize talebiniz üyeye iletildi! Görev geliştirilmek üzere geri gönderildi.`);
}

// ============================================================
// YAPAY ZEKA SATIR SATIR KOD ANALİZİ & AÇIKLAYICI MOTORU
// ============================================================

function isLineCommentOnly(trimmed) {
    return (
        trimmed.startsWith("//") ||
        trimmed.startsWith("#") ||
        trimmed.startsWith("/*") ||
        trimmed.startsWith("*") ||
        trimmed.startsWith("<!--") ||
        trimmed.startsWith("-->") ||
        trimmed.startsWith("--")
    );
}

function analyzeCodeLineByLine(code, lang = 'javascript') {
    if (!code || !code.trim()) {
        return `<div style="color:#94a3b8; font-size:12px; padding:10px;">Açıklanacak kod bulunamadı. Lütfen önce bir kod bloğu yazın.</div>`;
    }

    const lines = code.split("\n");
    const annotations = [];
    const commentNotes = [];

    for (let i = 0; i < lines.length; i++) {
        const lineNumber = i + 1;
        const trimmed = lines[i].trim();
        if (!trimmed) continue;

        if (isLineCommentOnly(trimmed)) {
            if (commentNotes.length < 4) {
                commentNotes.push({
                    lineNum: lineNumber,
                    snippet: trimmed.length > 55 ? trimmed.substring(0, 52) + "..." : trimmed,
                    type: "Yorum / Görev Notu",
                    desc: "Bu satır yalnızca açıklama/görev notudur; tarayıcı veya derleyici tarafından çalıştırılmaz."
                });
            }
            continue;
        }

        let desc = "";
        let blockType = "İşlem";

        if (/^(import|from|using|#include|require)/i.test(trimmed)) {
            blockType = "Modül / Kütüphane";
            desc = "Gerekli harici kütüphaneler, bağımlılıklar ve namespace bildirimleri projeye dahil ediliyor.";
        } else if (/^(function|def|public\s+void|async\s+function|const\s+\w+\s*=\s*(async\s*)?\()/i.test(trimmed)) {
            blockType = "Fonksiyon";
            desc = "İş mantığını yöneten fonksiyon başlatılıyor.";
        } else if (/^(class|interface|struct)/i.test(trimmed)) {
            blockType = "Sınıf / Model";
            desc = "Veri yapısını ve davranışları tanımlayan sınıf veya yapı tanımlanıyor.";
        } else if (/^(select|insert|update|delete|create\s+table)/i.test(trimmed)) {
            blockType = "SQL Sorgusu";
            desc = "İlişkisel veritabanı üzerinde veri okuma veya değiştirme sorgusu tanımlanıyor.";
        } else if (/^(for|while|foreach|\.forEach|\.map)/i.test(trimmed)) {
            blockType = "Döngü";
            desc = "Koleksiyon veya aralık üzerinde tekrarlı işlem akışı yürütülüyor.";
        } else if (/^(if|else\s+if|else|switch)/i.test(trimmed)) {
            blockType = "Koşullu Akış";
            desc = "Belirtilen koşula göre farklı çalışma dalları kontrol ediliyor.";
        } else if (/^(return|res\.send|res\.json|std::cout|Console\.WriteLine|print|console\.log)/i.test(trimmed)) {
            blockType = "Çıktı / Yanıt";
            desc = "İşlenen sonucun ekrana veya çağıran tarafa aktarılması sağlanıyor.";
        } else if (/^(try|catch|finally|throw|except)/i.test(trimmed)) {
            blockType = "Hata Yönetimi";
            desc = "Çalışma zamanı istisnalarını yakalamak ve yönetmek için blok tanımlanıyor.";
        } else if (/<[a-z!\/][a-z0-9\-]*/i.test(trimmed)) {
            blockType = "HTML / Arayüz";
            desc = "Sayfa yapısını veya arayüz bileşenini oluşturan HTML etiketi tanımlanıyor.";
        } else {
            blockType = "Veri / İfade";
            desc = "Değer ataması veya program ifadesi tanımlanıyor.";
        }

        annotations.push({
            lineNum: lineNumber,
            snippet: trimmed.length > 55 ? trimmed.substring(0, 52) + "..." : trimmed,
            type: blockType,
            desc: desc
        });

        if (annotations.length >= 8) break;
    }

    const renderLineCards = (arr) => arr.map(a => `
        <div class="ai-line-box">
            <div class="ai-line-meta">
                <span class="ai-line-num-badge">Satır ${a.lineNum}</span>
                <span class="ai-line-code-snippet">${escapeHtml(a.snippet)}</span>
                <span style="font-size:10px; color:#38bdf8; margin-left:auto; font-weight:600;">[${escapeHtml(a.type)}]</span>
            </div>
            <div class="ai-line-desc">${escapeHtml(a.desc)}</div>
        </div>
    `).join("");

    if (annotations.length === 0) {
        const displayRows = commentNotes.length > 0 ? commentNotes : [{
            lineNum: 1,
            snippet: code.trim().substring(0, 52),
            type: "Yorum / Metin",
            desc: "Çalıştırılabilir bir kod ifadesi algılanmadı."
        }];
        return `
            <div class="ai-annotation-header">
                <span class="ai-annotation-title">
                    <i class="fa-solid fa-microchip"></i> Yerel Satır Analizi (AI Çevrimdışı)
                </span>
                <span style="font-size:11px; color:#fbbf24;">Yalnızca Not / Yorum</span>
            </div>
            <div class="ai-annotation-lines-list">
                ${renderLineCards(displayRows)}
            </div>
            <div class="ai-mentor-verdict" style="background:rgba(245,158,11,0.12); border-color:rgba(245,158,11,0.35); color:#fbbf24;">
                <i class="fa-solid fa-circle-info"></i>
                <div>
                    Henüz çalıştırılabilir bir kod satırı yazılmamış. Kendi kodunu ekledikten sonra tekrar <strong>Satır Açıkla</strong> butonuna basabilirsin.
                </div>
            </div>
        `;
    }

    return `
        <div class="ai-annotation-header">
            <span class="ai-annotation-title">
                <i class="fa-solid fa-microchip"></i> Yerel Kural Analizi (AI Çevrimdışı)
            </span>
            <span style="font-size:11px; color:#94a3b8;">${annotations.length} Satır İncelendi</span>
        </div>
        <div class="ai-annotation-lines-list">
            ${renderLineCards(annotations)}
        </div>
        <div class="ai-mentor-verdict" style="background:rgba(56,189,248,0.1); border-color:rgba(56,189,248,0.3); color:#bae6fd;">
            <i class="fa-solid fa-circle-info"></i>
            <div>
                <strong>Not:</strong> Canlı AI satır analiz servisi (<code>/api/ai/explain-code</code>) henüz yanıt vermediği için geçici yerel kural özeti gösteriliyor.
            </div>
        </div>
    `;
}

function getExplainCodeEndpoint() {
    if (typeof window !== 'undefined' && window.ESMA_EXPLAIN_CODE_ENDPOINT) {
        return window.ESMA_EXPLAIN_CODE_ENDPOINT;
    }
    const isLocalHost = typeof window !== 'undefined' &&
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    return isLocalHost
        ? 'http://localhost:5000/api/ai/explain-code'
        : 'https://cod2026-socratic-ai.onrender.com/api/ai/explain-code';
}

function renderAiExplainResultHtml(data, isLesson = false) {
    const headerTitle = isLesson
        ? 'COD+ Koç — Satır Satır Kod Açıklaması'
        : 'COD+ Asistan — Satır Satır Kod Açıklaması';

    let html = `<div style="font-weight:bold; color:#38bdf8; margin-bottom:12px; display:flex; align-items:center; gap:8px;"><i class="fa-solid fa-wand-magic-sparkles"></i> ${headerTitle}</div>`;

    html += data.lines.map(l => `
        <div style="margin-bottom:8px; padding:8px 12px; background:rgba(255,255,255,0.03); border-left:3px solid #38bdf8; border-radius:6px;">
            <div style="font-family:'Fira Code', monospace; color:#f1f5f9; font-size:11.5px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <span>Satır ${escapeHtml(String(l.line ?? ''))}: <code>${escapeHtml(String(l.code ?? ''))}</code></span>
                ${l.category ? `<span style="font-size:10px; color:#c084fc; font-weight:700;">[${escapeHtml(String(l.category))}]</span>` : ''}
            </div>
            <div style="color:#cbd5e1; font-size:12px; margin-top:4px; line-height:1.48;">💡 ${escapeHtml(String(l.explanation ?? ''))}</div>
        </div>
    `).join('');

    if (Array.isArray(data.warnings) && data.warnings.length > 0) {
        html += `<div style="margin-top:10px; padding:9px 12px; background:rgba(245,158,11,0.12); border:1px solid rgba(245,158,11,0.35); border-radius:8px; color:#fde68a; font-size:12px;">
            <strong><i class="fa-solid fa-triangle-exclamation"></i> Dikkat Edilmesi Gerekenler:</strong>
            <ul style="margin:6px 0 0 18px; padding:0;">${data.warnings.map(w => `<li>${escapeHtml(String(w))}</li>`).join('')}</ul>
        </div>`;
    }

    if (data.verdict) {
        html += `<div class="ai-mentor-verdict" style="margin-top:12px; padding:10px 14px; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.3); border-radius:8px; color:#34d399; font-size:12px;"><i class="fa-solid fa-circle-check"></i> <strong>AI Değerlendirmesi:</strong> ${escapeHtml(String(data.verdict))}</div>`;
    }

    return html;
}

async function requestAiExplainCode({ code, language, isLesson = false, lessonId = null, lessonTitle = null }) {
    const endpoint = getExplainCodeEndpoint();
    if (!endpoint) return { ok: false };

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 12000) : null;

    try {
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller ? controller.signal : undefined,
            body: JSON.stringify({
                code,
                language: (language || 'html').toLowerCase(),
                mode: isLesson ? 'lesson_line_explain' : 'ide_line_explain',
                persona_name: isLesson ? 'COD+ Koç' : 'COD+ Asistan',
                is_lesson: isLesson,
                can_provide_code: !isLesson,
                lesson_id: isLesson ? lessonId : null,
                lesson_title: isLesson ? lessonTitle : null
            })
        });
        if (!res.ok) return { ok: false };
        const data = await res.json();
        if (data && Array.isArray(data.lines) && data.lines.length > 0) {
            return { ok: true, html: renderAiExplainResultHtml(data, isLesson) };
        }
    } catch (err) {
        console.warn("Canlı AI satır analizi yanıt vermedi, yerel analiz motoruna geçiliyor:", err.message);
    } finally {
        if (timeoutId) clearTimeout(timeoutId);
    }
    return { ok: false };
}

async function explainCurrentIdeCode() {
    wakeIdeOutput('sandbox', true);
    const editor = document.getElementById("code-editor");
    const frame = document.getElementById("output-frame");
    const consoleBox = document.getElementById("output-console");
    const aiLinesBox = document.getElementById("output-ai-lines");
    const badge = document.getElementById("output-engine-badge");
    const title = document.getElementById("output-header-title");
    const icon = document.getElementById("output-header-icon");

    if (!editor || !aiLinesBox) return;

    const code = editor.value.trim();
    if (!code) {
        alert("Lütfen önce editöre açıklanmasını istediğiniz bir kod yazın.");
        return;
    }

    if (frame) frame.style.display = "none";
    if (consoleBox) consoleBox.style.display = "none";
    aiLinesBox.style.display = "block";

    if (title) title.innerText = "COD+ Asistan — Satır Satır Analiz";
    if (icon) icon.className = "fa-solid fa-wand-magic-sparkles";
    if (badge) {
        badge.innerText = "COD+ AI Analizi";
        badge.style.background = "rgba(168,85,247,0.15)";
        badge.style.color = "#c084fc";
        badge.style.borderColor = "rgba(168,85,247,0.35)";
    }

    aiLinesBox.innerHTML = `<div style="text-align:center; padding:30px; color:#38bdf8;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><br><br>COD+ Asistan kod bloklarınızı satır satır inceliyor...</div>`;

    const lang = (activeSandboxLang || 'html').toLowerCase();
    const aiRes = await requestAiExplainCode({ code, language: lang, isLesson: false });
    if (aiRes.ok) {
        aiLinesBox.innerHTML = aiRes.html;
        return;
    }

    if (badge) {
        badge.innerText = "Yerel Analiz";
        badge.style.background = "rgba(245,158,11,0.14)";
        badge.style.color = "#fbbf24";
        badge.style.borderColor = "rgba(245,158,11,0.35)";
    }
    aiLinesBox.innerHTML = analyzeCodeLineByLine(code, lang);
}

// ============================================================
// AKILLI KOD TAMAMLAMA MOTORU (INTELLISENSE)
// ============================================================

const vsCodeDictionary = {
    html: [
        { text: "div", insert: "<div class=\"$1\">$0</div>", type: "tag", desc: "HTML Bölüm Kapsayıcısı" },
        { text: "section", insert: "<section id=\"$1\">\n  $0\n</section>", type: "tag", desc: "Anlamsal Bölüm" },
        { text: "h1", insert: "<h1>$0</h1>", type: "tag", desc: "Birincil Başlık" },
        { text: "p", insert: "<p>$0</p>", type: "tag", desc: "Metin Paragrafı" },
        { text: "button", insert: "<button type=\"button\" class=\"btn\">$0</button>", type: "tag", desc: "Tıklanabilir Buton" },
        { text: "input", insert: "<input type=\"text\" placeholder=\"$1\" />", type: "tag", desc: "Girdi Alanı" },
        { text: "form", insert: "<form onsubmit=\"$1\">\n  $0\n</form>", type: "tag", desc: "Kullanıcı Formu" },
        { text: "span", insert: "<span>$0</span>", type: "tag", desc: "Satır İçi Metin" }
    ],
    css: [
        { text: "display: flex;", insert: "display: flex;\nalign-items: center;\njustify-content: space-between;", type: "snippet", desc: "Flexbox Yerleşimi" },
        { text: "border-radius", insert: "border-radius: 12px;", type: "property", desc: "Köşe Yuvarlama" },
        { text: "background", insert: "background: rgba(15, 23, 42, 0.85);", type: "property", desc: "Arka Plan Rengi" },
        { text: "color", insert: "color: #38bdf8;", type: "property", desc: "Metin Rengi" },
        { text: "backdrop-filter", insert: "backdrop-filter: blur(12px);", type: "property", desc: "Bulanıklık Efekti" },
        { text: "box-shadow", insert: "box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);", type: "property", desc: "Kutu Gölgesi" }
    ],
    javascript: [
        { text: "console.log", insert: "console.log($0);", type: "method", desc: "Konsola Çıktı Yazdır" },
        { text: "document.getElementById", insert: "document.getElementById(\"$1\");", type: "method", desc: "ID ile Eleman Seç" },
        { text: "addEventListener", insert: "addEventListener(\"click\", (e) => {\n  $0\n});", type: "method", desc: "Olay Dinleyici" },
        { text: "function", insert: "function $1($2) {\n  $0\n}", type: "keyword", desc: "Fonksiyon Tanımı" },
        { text: "async function", insert: "async function $1() {\n  const res = await fetch(\"$2\");\n  return res.json();\n}", type: "snippet", desc: "Asenkron İstek" },
        { text: "const", insert: "const $1 = $2;", type: "keyword", desc: "Sabit Tanımlama" },
        { text: "let", insert: "let $1 = $2;", type: "keyword", desc: "Değişken Tanımlama" },
        { text: "map", insert: ".map(item => item.$0)", type: "method", desc: "Dizi Dönüşümü" },
        { text: "filter", insert: ".filter(item => $0)", type: "method", desc: "Dizi Filtreleme" }
    ],
    python: [
        { text: "def", insert: "def $1($2):\n    \"\"\"$3\"\"\"\n    return $0", type: "keyword", desc: "Fonksiyon Tanımı" },
        { text: "print", insert: "print(f\"{$0}\")", type: "method", desc: "Konsol Çıktısı" },
        { text: "import", insert: "import $0", type: "keyword", desc: "Modül Dahil Et" },
        { text: "class", insert: "class $1:\n    def __init__(self):\n        pass", type: "keyword", desc: "Sınıf Tanımı" },
        { text: "for in", insert: "for item in $1:\n    print(item)", type: "snippet", desc: "Döngü" },
        { text: "try except", insert: "try:\n    $1\nexcept Exception as e:\n    print(e)", type: "snippet", desc: "Hata Yakalama" }
    ],
    sql: [
        { text: "SELECT * FROM", insert: "SELECT * FROM $1 WHERE $2;", type: "keyword", desc: "Veri Sorgulama" },
        { text: "INSERT INTO", insert: "INSERT INTO $1 (col1, col2) VALUES ('val1', 'val2');", type: "keyword", desc: "Veri Ekleme" },
        { text: "UPDATE SET", insert: "UPDATE $1 SET status = 'active' WHERE id = 1;", type: "keyword", desc: "Veri Güncelleme" },
        { text: "DELETE FROM", insert: "DELETE FROM $1 WHERE id = $2;", type: "keyword", desc: "Veri Silme" },
        { text: "INNER JOIN", insert: "INNER JOIN $1 ON $1.id = $2.foreign_id", type: "keyword", desc: "Tablo Birleştirme" },
        { text: "CREATE TABLE", insert: "CREATE TABLE $1 (\n    id SERIAL PRIMARY KEY,\n    name VARCHAR(100) NOT NULL\n);", type: "snippet", desc: "Tablo Oluşturma" }
    ],
    csharp: [
        { text: "Console.WriteLine", insert: "Console.WriteLine(\"$0\");", type: "method", desc: "Konsol Çıktısı" },
        { text: "public class", insert: "public class $1\n{\n    public int Id { get; set; }\n}", type: "keyword", desc: "Sınıf Tanımı" },
        { text: "public void", insert: "public void $1()\n{\n    $0\n}", type: "keyword", desc: "Metot Tanımı" },
        { text: "using System;", insert: "using System;\nusing System.Collections.Generic;\nusing System.Linq;", type: "snippet", desc: "Temel İsim Alanları" }
    ],
    cpp: [
        { text: "std::cout", insert: "std::cout << \"$0\" << std::endl;", type: "method", desc: "Konsol Çıktısı" },
        { text: "#include <iostream>", insert: "#include <iostream>\n#include <vector>\n#include <string>", type: "snippet", desc: "C++ Başlık Dosyaları" },
        { text: "int main()", insert: "int main() {\n    std::cout << \"Hello COD+\" << std::endl;\n    return 0;\n}", type: "snippet", desc: "Giriş Noktası" }
    ]
};

function setupVsCodeAutocomplete(textarea, getLangCallback) {
    if (!textarea || textarea._hasAutocomplete) return;
    textarea._hasAutocomplete = true;

    // Dropdown elemanını oluştur ve body'e ekle
    const dropdown = document.createElement("div");
    dropdown.className = "vscode-autocomplete-dropdown";
    document.body.appendChild(dropdown);

    let activeIndex = 0;
    let currentSuggestions = [];

    function getNormalizedLang() {
        const raw = getLangCallback ? getLangCallback() : 'javascript';
        const l = raw.toLowerCase();
        if (l.includes("html")) return "html";
        if (l.includes("css")) return "css";
        if (l.includes("python") || l.includes("py")) return "python";
        if (l.includes("sql")) return "sql";
        if (l.includes("csharp") || l.includes("c#")) return "csharp";
        if (l.includes("cpp") || l.includes("c++")) return "cpp";
        return "javascript";
    }

    function positionDropdown() {
        const rect = textarea.getBoundingClientRect();
        dropdown.style.left = `${rect.left + 20}px`;
        dropdown.style.top = `${rect.top + 36}px`;
        dropdown.style.width = `${Math.min(320, rect.width - 40)}px`;
    }

    function showSuggestions(list) {
        if (!list || list.length === 0) {
            hideDropdown();
            return;
        }
        currentSuggestions = list;
        activeIndex = 0;
        dropdown.innerHTML = "";

        const iconClasses = {
            keyword: "icon-keyword",
            method: "icon-method",
            property: "icon-property",
            snippet: "icon-snippet",
            tag: "icon-tag"
        };
        const iconSymbols = {
            keyword: "🔤",
            method: "🟣",
            property: "🟧",
            snippet: "⚡",
            tag: "🏷️"
        };

        list.forEach((item, idx) => {
            const div = document.createElement("div");
            div.className = `vscode-item ${idx === 0 ? 'selected' : ''}`;
            div.innerHTML = `
                <div class="vscode-item-left">
                    <span class="vscode-icon ${iconClasses[item.type] || 'icon-keyword'}">${iconSymbols[item.type] || '🔷'}</span>
                    <span class="vscode-match-text">${escapeHtml(item.text)}</span>
                </div>
                <span class="vscode-item-type">${item.desc || item.type}</span>
            `;
            div.addEventListener("mousedown", (e) => {
                e.preventDefault();
                insertSuggestion(item);
            });
            dropdown.appendChild(div);
        });

        positionDropdown();
        dropdown.style.display = "block";
    }

    function hideDropdown() {
        dropdown.style.display = "none";
        currentSuggestions = [];
    }

    function insertSuggestion(item) {
        const textToInsert = (item.insert || item.text).replace(/\$\d+/g, "");
        const val = textarea.value;
        const start = textarea.selectionStart;
        
        // İmleçten önceki son kelimeyi bul
        const before = val.substring(0, start);
        const match = before.match(/[\w<#:\.\-]+$/);
        const prefixLen = match ? match[0].length : 0;

        const newBefore = val.substring(0, start - prefixLen) + textToInsert;
        const after = val.substring(start);

        textarea.value = newBefore + after;
        textarea.selectionStart = textarea.selectionEnd = newBefore.length;
        hideDropdown();
        textarea.focus();

        // Eğer textarea bir girdi olayını tetikliyorsa (örneğin IDE canlı çıktı veya otomatik kayıt)
        textarea.dispatchEvent(new Event('input'));
    }

    textarea.addEventListener("keydown", (e) => {
        // Ctrl + Space ile manuel tetikleme
        if (e.ctrlKey && e.code === "Space") {
            e.preventDefault();
            const lang = getNormalizedLang();
            const dict = vsCodeDictionary[lang] || vsCodeDictionary.javascript;
            showSuggestions(dict);
            return;
        }

        if (dropdown.style.display === "block") {
            if (e.key === "ArrowDown") {
                e.preventDefault();
                activeIndex = (activeIndex + 1) % currentSuggestions.length;
                updateSelection();
                return;
            }
            if (e.key === "ArrowUp") {
                e.preventDefault();
                activeIndex = (activeIndex - 1 + currentSuggestions.length) % currentSuggestions.length;
                updateSelection();
                return;
            }
            if (e.key === "Enter" || e.key === "Tab") {
                e.preventDefault();
                if (currentSuggestions[activeIndex]) {
                    insertSuggestion(currentSuggestions[activeIndex]);
                }
                return;
            }
            if (e.key === "Escape") {
                hideDropdown();
                return;
            }
        }
    });

    function updateSelection() {
        const items = dropdown.querySelectorAll(".vscode-item");
        items.forEach((it, idx) => {
            if (idx === activeIndex) {
                it.classList.add("selected");
                it.scrollIntoView({ block: "nearest" });
            } else {
                it.classList.remove("selected");
            }
        });
    }

    textarea.addEventListener("input", (e) => {
        const val = textarea.value;
        const start = textarea.selectionStart;
        const before = val.substring(0, start);
        const match = before.match(/[\w<#:\.\-]+$/);

        if (!match || match[0].length < 2) {
            hideDropdown();
            return;
        }

        const query = match[0].toLowerCase();
        const lang = getNormalizedLang();
        const dict = vsCodeDictionary[lang] || vsCodeDictionary.javascript;

        const filtered = dict.filter(item => 
            item.text.toLowerCase().includes(query) || (item.desc && item.desc.toLowerCase().includes(query))
        );

        if (filtered.length > 0) {
            showSuggestions(filtered);
        } else {
            hideDropdown();
        }
    });

    textarea.addEventListener("blur", () => {
        setTimeout(hideDropdown, 200);
    });
}

// ============================================================
// DANIŞMAN HAFIZASI & YAPAY ZEKA ÖĞRENME SİSTEMİ
// ============================================================

const defaultMentorAdvices = [
    {
        id: "adv_1",
        mentorName: "Deniz Kaya",
        topic: "Güvenlik & Kimlik Doğrulama",
        advice: "Parolalar veritabanında asla düz metin saklanamaz! Daima bcrypt veya Argon2 ile tuzlu hashlenmeli ve JWT token süresi kısıtlı tutulmalıdır."
    },
    {
        id: "adv_2",
        mentorName: "Deniz Kaya",
        topic: "Veritabanı & SQL Mimarisi",
        advice: "SQL Injection riskini sıfırlamak için string birleştirmelerden kaçının; her zaman Prepared Statements ve parametreli sorgu kullanın."
    },
    {
        id: "adv_3",
        mentorName: "Deniz Kaya",
        topic: "Frontend & Performans",
        advice: "Büyük veri listelerinde sanal liste (virtual scroll) kullanın ve state güncellemelerinde gereksiz DOM re-render'larını minimize edin."
    }
];

function getMentorAdvices() {
    const saved = localStorage.getItem("codplus_mentor_advices");
    if (saved) {
        try { return JSON.parse(saved); } catch(e) {}
    }
    return defaultMentorAdvices;
}

function saveMentorAdvices(advices) {
    localStorage.setItem("codplus_mentor_advices", JSON.stringify(advices));
}

function learnMentorAdvice(topic, feedback) {
    if (!feedback) return;
    const advices = getMentorAdvices();
    advices.unshift({
        id: "adv_" + Date.now(),
        mentorName: userProfile.username || 'Deniz Kaya',
        topic: topic,
        advice: feedback
    });
    saveMentorAdvices(advices);
}

// ============================================================
// DANIŞMAN DAVRANIŞ OLAY KAYDI (MENTOR BEHAVIOR EVENTS LOG)
// ============================================================
const ESMA_MENTOR_LEARN_ENDPOINT = window.ESMA_MENTOR_LEARN_ENDPOINT || (
    (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'))
        ? 'http://localhost:5000/api/ai/mentor-learn'
        : 'https://cod2026-socratic-ai.onrender.com/api/ai/mentor-learn'
);

function getMentorEvents() {
    try {
        const saved = localStorage.getItem("codplus_mentor_events");
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch (e) {}
    return [];
}

function saveMentorEvents(events) {
    try {
        const capped = Array.isArray(events) ? events.slice(0, 100) : [];
        localStorage.setItem("codplus_mentor_events", JSON.stringify(capped));
    } catch (e) {}
}

function recordMentorEvent(eventType, payload = {}) {
    if (!eventType) return null;
    const evt = {
        id: "mevt_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        type: eventType,
        mentor_name: (userProfile && (userProfile.username || userProfile.name)) || "Danışman",
        mentor_email: (userProfile && userProfile.email) || "",
        mentor_role: (userProfile && userProfile.role) || "ogrenci",
        project_id: payload.project_id || null,
        project_title: payload.project_title || null,
        task_id: payload.task_id || null,
        task_title: payload.task_title || null,
        assignee: payload.assignee || null,
        tech: payload.tech || null,
        feedback: payload.feedback || "",
        metadata: payload.metadata || {},
        timestamp: new Date().toISOString()
    };

    const events = getMentorEvents();
    events.unshift(evt);
    saveMentorEvents(events);

    if (ESMA_MENTOR_LEARN_ENDPOINT && typeof fetch === "function") {
        try {
            fetch(ESMA_MENTOR_LEARN_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    user_id: evt.mentor_email || evt.mentor_name,
                    event: evt
                })
            }).catch(() => {});
        } catch (e) {}
    }

    return evt;
}

// ============================================================
// ARKADAŞLIK VE İLETİŞİM AĞI MODÜLÜ
// ============================================================

const defaultFriends = [
    { id: "f1", name: "Ahmet Yılmaz", role: "ogrenci", field: "Frontend Geliştirici (HTML/CSS)", status: "accepted", online: true, avatar: "👨‍💻" },
    { id: "f2", name: "Zeynep Kaya", role: "danisman", field: "Kıdemli Backend & Python Mentörü", status: "accepted", online: true, avatar: "👩‍🏫" },
    { id: "f3", name: "Can Demir", role: "ogrenci", field: "SQL & Veritabanı Mimarisi", status: "accepted", online: false, avatar: "🧑‍💻" },
    { id: "f4", name: "Elif Arslan", role: "ogrenci", field: "Fullstack Web & React", status: "pending", online: true, avatar: "👩‍💻" }
];

function getFriends() {
    const saved = localStorage.getItem("codplus_friends");
    if (saved) {
        try { return JSON.parse(saved); } catch(e) {}
    }
    return defaultFriends;
}

function saveFriends(friends) {
    localStorage.setItem("codplus_friends", JSON.stringify(friends));
    updateFriendsBadge();
}

function updateFriendsBadge() {
    const friends = getFriends();
    const pending = friends.filter(f => f.status === 'pending');
    const badge = document.getElementById("friends-nav-badge");
    if (badge) {
        badge.style.display = pending.length > 0 ? "block" : "none";
    }
    const countEl = document.getElementById("ftab-friends-count");
    const reqEl = document.getElementById("ftab-req-count");
    if (countEl) countEl.innerText = friends.filter(f => f.status === 'accepted').length;
    if (reqEl) reqEl.innerText = pending.length;
}

function openFriendsModal() {
    const modal = document.getElementById("friends-modal");
    if (modal) modal.classList.remove("hidden");
    updateFriendsBadge();
    renderFriendsList();
    renderFriendRequests();
    renderFriendSuggestions();
}

function closeFriendsModal() {
    const modal = document.getElementById("friends-modal");
    if (modal) modal.classList.add("hidden");
}

function switchFriendTab(tab) {
    const tabs = ['friends', 'search', 'requests'];
    tabs.forEach(t => {
        const btn = document.getElementById(`ftab-${t}`);
        const panel = document.getElementById(`friend-tab-content-${t}`);
        if (t === tab) {
            if (btn) btn.classList.add("active");
            if (panel) panel.classList.remove("hidden");
        } else {
            if (btn) btn.classList.remove("active");
            if (panel) panel.classList.add("hidden");
        }
    });
}

function getInitialsMonogram(name) {
    const parts = String(name || 'Üye').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'Ü';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderFriendsList() {
    const container = document.getElementById("friends-list-container");
    if (!container) return;
    container.innerHTML = "";

    const friends = getFriends().filter(f => f.status === 'accepted');
    if (friends.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:30px; color:#94a3b8; font-size:13px;">Henüz arkadaşınız bulunmuyor. 'Arkadaş Ekle' sekmesinden yeni geliştiriciler ekleyebilirsiniz.</div>`;
        return;
    }

    const isMentor = (userProfile && userProfile.role === 'danisman');
    friends.forEach(f => {
        const item = document.createElement("div");
        item.className = "friend-row-card";
        item.innerHTML = `
            <div style="display:flex; align-items:center; gap:11px;">
                <div class="friend-avatar-monogram">${escapeHtml(getInitialsMonogram(f.name))}</div>
                <div>
                    <div style="font-size:13.5px; font-weight:500; color:#f1f5f9; display:flex; align-items:center; gap:7px;">
                        <span>${escapeHtml(f.name)}</span>
                        <span class="friend-online-dot ${f.online ? 'online' : ''}"></span>
                        <span class="friend-status-text">${f.online ? 'Çevrimiçi' : 'Çevrimdışı'}</span>
                    </div>
                    <div style="font-size:11.5px; color:#94a3b8;">${escapeHtml(f.field || 'Yazılımcı')}</div>
                </div>
            </div>
            <div style="display:flex; gap:6px;">
                <button type="button" class="friend-action-btn primary" onclick="openChatMessengerModal('${escapeHtml(f.name)}')" title="Mesaj Gönder">
                    <i class="fa-regular fa-comment-dots"></i> Mesaj
                </button>
                ${isMentor ? '' : `<button type="button" class="friend-action-btn nav-student-only" onclick="inviteFriendToDuel('${escapeHtml(f.name)}')" title="1v1 Düelloya Davet Et">
                    <i class="fa-solid fa-bolt" style="font-size:11px; color:#cbd5e1;"></i> Düello
                </button>`}
            </div>
        `;
        container.appendChild(item);
    });
}

function renderFriendRequests() {
    const container = document.getElementById("friend-requests-container");
    if (!container) return;
    container.innerHTML = "";

    const requests = getFriends().filter(f => f.status === 'pending');
    if (requests.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:30px; color:#94a3b8; font-size:13px;">Bekleyen yeni arkadaşlık isteğiniz yok.</div>`;
        return;
    }

    requests.forEach(f => {
        const item = document.createElement("div");
        item.className = "friend-row-card";
        item.innerHTML = `
            <div style="display:flex; align-items:center; gap:11px;">
                <div class="friend-avatar-monogram">${escapeHtml(getInitialsMonogram(f.name))}</div>
                <div>
                    <div style="font-size:13.5px; font-weight:500; color:#f1f5f9;">${escapeHtml(f.name)}</div>
                    <div style="font-size:11.5px; color:#94a3b8;">${escapeHtml(f.field || 'Yazılımcı')} · Arkadaşlık İsteği</div>
                </div>
            </div>
            <div style="display:flex; gap:6px;">
                <button type="button" class="friend-action-btn accept" onclick="acceptFriendRequest('${f.id}')">
                    <i class="fa-solid fa-check" style="font-size:11px;"></i> Kabul Et
                </button>
                <button type="button" class="friend-action-btn reject" onclick="rejectFriendRequest('${f.id}')">
                    <i class="fa-solid fa-xmark" style="font-size:11px;"></i> Reddet
                </button>
            </div>
        `;
        container.appendChild(item);
    });
}

function renderFriendSuggestions() {
    const container = document.getElementById("friend-suggestions-container");
    if (!container) return;
    const suggestions = [
        { name: "Kerem Aksoy", field: "Frontend & CSS Grid Uzmanı" },
        { name: "Selin Yılmaz", field: "Python & Veri Bilimi Mentörü" },
        { name: "Emre Koç", field: "C++ Oyun Geliştirici" }
    ];
    container.innerHTML = suggestions.map(s => `
        <div class="friend-row-card">
            <div style="display:flex; align-items:center; gap:11px;">
                <div class="friend-avatar-monogram">${escapeHtml(getInitialsMonogram(s.name))}</div>
                <div>
                    <div style="font-size:13.5px; font-weight:500; color:#f1f5f9;">${s.name}</div>
                    <div style="font-size:11.5px; color:#94a3b8;">${s.field}</div>
                </div>
            </div>
            <button type="button" class="friend-action-btn primary" onclick="sendFriendRequest('${s.name}')">
                <i class="fa-solid fa-user-plus" style="font-size:11px;"></i> İstek Gönder
            </button>
        </div>
    `).join('');
}

function acceptFriendRequest(id) {
    const friends = getFriends();
    const f = friends.find(item => item.id === id);
    if (f) {
        f.status = 'accepted';
        saveFriends(friends);
        renderFriendsList();
        renderFriendRequests();
        alert(`🎉 ${f.name} ile artık arkadaşsınız! Mesaj gönderebilir ve projelerinize ekip üyesi olarak ekleyebilirsiniz.`);
    }
}

function rejectFriendRequest(id) {
    let friends = getFriends();
    friends = friends.filter(item => item.id !== id);
    saveFriends(friends);
    renderFriendRequests();
}

function sendFriendRequest(name) {
    const targetName = name || (document.getElementById("friend-search-input") ? document.getElementById("friend-search-input").value.trim() : "");
    if (!targetName) {
        alert("Lütfen geçerli bir isim yazın.");
        return;
    }
    const friends = getFriends();
    if (friends.some(f => f.name.toLowerCase() === targetName.toLowerCase())) {
        alert(`${targetName} zaten arkadaş listenizde veya bekleyen isteklerde mevcut.`);
        return;
    }
    friends.push({
        id: "f_" + Date.now(),
        name: targetName,
        role: "ogrenci",
        field: "Geliştirici / Yazılım Öğrencisi",
        status: "accepted", // Hızlı test kolaylığı için anında onaylıyoruz
        online: true,
        avatar: "👨‍💻"
    });
    saveFriends(friends);
    renderFriendsList();
    renderFriendSuggestions();
    alert(`✅ ${targetName} adlı geliştiriciye arkadaşlık isteğiniz onaylandı ve arkadaş listenize eklendi!`);
}

function searchFriends() {
    const query = document.getElementById("friend-search-input").value.trim().toLowerCase();
    if (!query) {
        renderFriendSuggestions();
        return;
    }
    const container = document.getElementById("friend-suggestions-container");
    if (!container) return;
    container.innerHTML = `
        <div class="friend-row-card">
            <div style="display:flex; align-items:center; gap:10px;">
                <span style="font-size:24px;">👨‍💻</span>
                <div>
                    <div style="font-size:13.5px; font-weight:700; color:#f8fafc;">${escapeHtml(query)}</div>
                    <div style="font-size:11.5px; color:#38bdf8;">COD+ Topluluk Kullanıcısı</div>
                </div>
            </div>
            <button type="button" onclick="sendFriendRequest('${escapeHtml(query)}')" style="background:rgba(56,189,248,0.15); border:1px solid #38bdf8; color:#38bdf8; padding:6px 12px; border-radius:10px; font-size:12px; cursor:pointer; font-weight:600;">
                <i class="fa-solid fa-user-plus"></i> Arkadaş Ekle
            </button>
        </div>
    `;
}

function inviteFriendToDuel(friendName) {
    closeFriendsModal();
    closeChatMessengerModal();
    openDuelModal();
    const titleEl = document.getElementById("duel-match-title");
    if (titleEl) {
        titleEl.innerText = `1v1 Düello: Sen vs ${friendName}!`;
    }
}

// ============================================================
// SOHBET & MESAJLAŞMA MODÜLÜ
// ============================================================

let activeChatFriendName = "Ahmet Yılmaz";

const defaultChatMessages = {
    "Ahmet Yılmaz": [
        { sender: "theirs", text: "Selam! Projedeki Frontend bileşenlerini tamamladım. Kodları inceledin mi?", time: "14:20" },
        { sender: "mine", text: "Harika eline sağlık! Ben de backend API uçlarını hazırlıyorum.", time: "14:22" },
        { sender: "theirs", text: "Süper, birazdan 1v1 HTML düellosu atalım mı?", time: "14:25" }
    ],
    "Zeynep Kaya": [
        { sender: "theirs", text: "Merhaba Deniz! Mentörlük alanında projenizin veritabanı şemasını inceledim, gayet sağlam görünüyor.", time: "10:15" },
        { sender: "mine", text: "Çok teşekkürler hocam! İndeksleme konusunda tavsiyeniz olur mu?", time: "10:18" },
        { sender: "theirs", text: "Sık sorgulanan sütunlara B-Tree index eklemen performansı 10 kat artıracaktır.", time: "10:20" }
    ],
    "Can Demir": [
        { sender: "theirs", text: "Dostum SQL derslerindeki GROUP BY sorgularını çözdün mü?", time: "Dün" },
        { sender: "mine", text: "Evet, HAVING filtresiyle birlikte çok iyi oturdu.", time: "Dün" }
    ]
};

function getChatMessages() {
    const saved = localStorage.getItem("codplus_chat_messages");
    if (saved) {
        try { return JSON.parse(saved); } catch(e) {}
    }
    return defaultChatMessages;
}

function saveChatMessages(chats) {
    localStorage.setItem("codplus_chat_messages", JSON.stringify(chats));
}

function openChatMessengerModal(targetFriend = null) {
    closeFriendsModal();
    const modal = document.getElementById("chat-messenger-modal");
    if (modal) modal.classList.remove("hidden");

    renderChatFriendsList();
    if (targetFriend) {
        selectChatFriend(targetFriend);
    } else {
        const friends = getFriends().filter(f => f.status === 'accepted');
        if (friends.length > 0) {
            selectChatFriend(friends[0].name);
        }
    }
}

function closeChatMessengerModal() {
    const modal = document.getElementById("chat-messenger-modal");
    if (modal) modal.classList.add("hidden");
}

function renderChatFriendsList() {
    const container = document.getElementById("chat-friends-list");
    if (!container) return;
    container.innerHTML = "";

    const friends = getFriends().filter(f => f.status === 'accepted');
    const countEl = document.getElementById("chat-friends-count");
    if (countEl) countEl.innerText = friends.length;

    friends.forEach(f => {
        const isActive = f.name === activeChatFriendName;
        const row = document.createElement("div");
        row.className = `chat-friend-row ${isActive ? 'active' : ''}`;
        row.onclick = () => selectChatFriend(f.name);
        row.innerHTML = `
            <div class="friend-avatar-monogram" style="width:30px; height:30px; font-size:11px;">${escapeHtml(getInitialsMonogram(f.name))}</div>
            <div style="flex:1; overflow:hidden;">
                <div style="font-size:13px; font-weight:500; color:#f1f5f9; white-space:nowrap; text-overflow:ellipsis; overflow:hidden;">${escapeHtml(f.name)}</div>
                <div style="font-size:11px; color:#94a3b8; white-space:nowrap; text-overflow:ellipsis; overflow:hidden;">${escapeHtml(f.field || 'Geliştirici')}</div>
            </div>
            ${f.online ? '<span class="friend-online-dot online"></span>' : ''}
        `;
        container.appendChild(row);
    });
}

function selectChatFriend(friendName) {
    activeChatFriendName = friendName;
    renderChatFriendsList();

    const nameEl = document.getElementById("chat-active-name");
    const statusEl = document.getElementById("chat-active-status");
    const avatarEl = document.getElementById("chat-active-avatar");

    const friend = getFriends().find(f => f.name === friendName) || { name: friendName, field: "Geliştirici", avatar: "👨‍💻", online: true };
    if (nameEl) nameEl.innerText = friend.name;
    if (statusEl) statusEl.innerText = friend.online ? `● Çevrimiçi (${friend.field})` : `○ Çevrimdışı (${friend.field})`;
    if (avatarEl) avatarEl.innerText = friend.avatar || "👨‍💻";

    renderActiveChatMessages();
}

function renderActiveChatMessages() {
    const container = document.getElementById("chat-messages-container");
    if (!container) return;
    container.innerHTML = "";

    const allChats = getChatMessages();
    const messages = allChats[activeChatFriendName] || [
        { sender: "theirs", text: `Selam! COD+ üzerinde birlikte kodlama veya düello yapmak harika olur.`, time: "Yeni" }
    ];

    messages.forEach(msg => {
        const bubble = document.createElement("div");
        bubble.className = `chat-bubble ${msg.sender}`;
        bubble.innerHTML = `
            <div>${escapeHtml(msg.text)}</div>
            <div style="font-size:10px; opacity:0.6; text-align:right; margin-top:3px;">${escapeHtml(msg.time || '')}</div>
        `;
        container.appendChild(bubble);
    });

    container.scrollTop = container.scrollHeight;
}

function sendChatMessage() {
    const input = document.getElementById("chat-input-text");
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    const allChats = getChatMessages();
    if (!allChats[activeChatFriendName]) {
        allChats[activeChatFriendName] = [];
    }

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    allChats[activeChatFriendName].push({
        sender: "mine",
        text,
        time: timeStr
    });

    saveChatMessages(allChats);
    input.value = "";
    renderActiveChatMessages();

    // Arkadaşın akıllı otomatik cevabı
    setTimeout(() => {
        simulateFriendReply(activeChatFriendName, text);
    }, 1000);
}

function simulateFriendReply(friendName, userText) {
    const allChats = getChatMessages();
    if (!allChats[friendName]) allChats[friendName] = [];

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const replies = [
        "Kesinlikle katılıyorum! Proje ekibine bu özelliği dahil edebiliriz.",
        "Harika bir fikir! Birazdan 1v1 Düello'ya girip test edelim mi?",
        "Ben de tam o konu üzerinde çalışıyordum, kodları birlikte inceleyelim.",
        "Mentörümüzle konuştum, mimari olarak bu yaklaşımı onayladı. Harika gidiyoruz!"
    ];
    const reply = replies[Math.floor(Math.random() * replies.length)];

    allChats[friendName].push({
        sender: "theirs",
        text: reply,
        time: timeStr
    });

    saveChatMessages(allChats);
    if (activeChatFriendName === friendName) {
        renderActiveChatMessages();
    }
}

function inviteActiveChatFriendToDuel() {
    inviteFriendToDuel(activeChatFriendName);
}

// ============================================================
// TAŞINABİLİR / SÜRÜKLENEBİLİR Cod+ AI ASİSTANI
// ============================================================

let isCodPlusAiMinimized = false;

function getAiPersonaMeta(mode = null) {
    const resolved = mode || (typeof resolveCodPlusAiMode === "function" ? resolveCodPlusAiMode("", null) : "general_assistant");
    if (resolved === "lesson_socratic") {
        return {
            mode: resolved,
            name: "COD+ Koç",
            badge: "Sokratik Koç",
            color: "#38bdf8",
            placeholder: "COD+ Koç'tan kademeli ipucu iste..."
        };
    }
    if (resolved === "mentor_clone") {
        return {
            mode: resolved,
            name: "COD+ Mentör",
            badge: "Danışman",
            color: "#c084fc",
            placeholder: "COD+ Mentör'e proje veya ekip sorusu sor..."
        };
    }
    if (resolved === "project_copilot") {
        return {
            mode: resolved,
            name: "COD+ Asistan",
            badge: "Proje Copilot",
            color: "#34d399",
            placeholder: "COD+ Asistan ile kod veya mimari geliştir..."
        };
    }
    return {
        mode: resolved,
        name: "COD+ Asistan",
        badge: "Asistan",
        color: "#00f2fe",
        placeholder: "COD+ Asistan'a bir soru sor..."
    };
}

function syncAiWidgetIdentity(mode = null) {
    const meta = getAiPersonaMeta(mode);
    const titleEl = document.getElementById("codplus-ai-title-text");
    const badgeEl = document.getElementById("codplus-ai-brand-badge");
    const inputEl = document.getElementById("codplus-ai-input");
    if (titleEl) titleEl.innerText = meta.name;
    if (badgeEl) {
        badgeEl.innerText = meta.badge;
        badgeEl.style.color = meta.color;
    }
    if (inputEl) inputEl.placeholder = meta.placeholder;
    return meta;
}

const CODPLUS_AI_LAYOUT_KEY = "codplus_ai_widget_layout";
const CODPLUS_AI_MIN_W = 310;
const CODPLUS_AI_MIN_H = 320;
const CODPLUS_AI_DEFAULT_W = 380;
const CODPLUS_AI_DEFAULT_H = 520;
let isCodPlusAiExpanded = false;
let codplusAiRestoreRect = null;

function getDefaultCodPlusAiRect(vw = window.innerWidth, vh = window.innerHeight) {
    const isMobile = vw <= 820;
    const bottomSafe = isMobile ? 68 : 8;
    const width = isMobile ? Math.min(330, Math.max(230, Math.round(vw * 0.84))) : CODPLUS_AI_DEFAULT_W;
    const height = isMobile ? Math.min(390, Math.max(220, Math.round((vh - bottomSafe) * 0.56))) : CODPLUS_AI_DEFAULT_H;
    return clampCodPlusAiRect({
        left: isMobile ? Math.round((vw - width) / 2) : 95,
        top: isMobile ? Math.max(12, Math.round((vh - bottomSafe - height) / 2)) : 85,
        width,
        height
    }, vw, vh);
}

function clampCodPlusAiRect(rect, vw = window.innerWidth, vh = window.innerHeight) {
    const isMobile = vw <= 820;
    const margin = 8;
    const bottomSafe = isMobile ? 68 : margin;
    const maxW = Math.max(220, vw - margin * 2);
    const maxH = Math.max(190, vh - margin - bottomSafe);
    const minW = Math.min(isMobile ? 220 : CODPLUS_AI_MIN_W, maxW);
    const minH = Math.min(isMobile ? 190 : CODPLUS_AI_MIN_H, maxH);

    const width = Math.round(Math.max(minW, Math.min(rect.width || CODPLUS_AI_DEFAULT_W, maxW)));
    const height = Math.round(Math.max(minH, Math.min(rect.height || CODPLUS_AI_DEFAULT_H, maxH)));
    const maxLeft = Math.max(margin, vw - width - margin);
    const maxTop = Math.max(margin, vh - height - bottomSafe);
    const left = Math.round(Math.max(margin, Math.min(rect.left ?? margin, maxLeft)));
    const top = Math.round(Math.max(margin, Math.min(rect.top ?? margin, maxTop)));

    return { left, top, width, height };
}

function computeCodPlusAiResizedRect(startRect, dir, dx, dy, vw = window.innerWidth, vh = window.innerHeight) {
    const isMobile = vw <= 820;
    const margin = 8;
    const bottomSafe = isMobile ? 68 : margin;
    const maxW = Math.max(220, vw - margin * 2);
    const maxH = Math.max(190, vh - margin - bottomSafe);
    const minW = Math.min(isMobile ? 220 : CODPLUS_AI_MIN_W, maxW);
    const minH = Math.min(isMobile ? 190 : CODPLUS_AI_MIN_H, maxH);

    let { left, top, width, height } = startRect;

    if (dir.includes("e")) {
        const availW = Math.max(minW, vw - margin - left);
        width = Math.max(minW, Math.min(startRect.width + dx, Math.min(maxW, availW)));
    }
    if (dir.includes("w")) {
        const rightEdge = startRect.left + startRect.width;
        const maxWestW = Math.max(minW, rightEdge - margin);
        width = Math.max(minW, Math.min(startRect.width - dx, Math.min(maxW, maxWestW)));
        left = rightEdge - width;
    }
    if (dir.includes("s")) {
        const availH = Math.max(minH, vh - bottomSafe - top);
        height = Math.max(minH, Math.min(startRect.height + dy, Math.min(maxH, availH)));
    }

    return {
        left: Math.round(left),
        top: Math.round(top),
        width: Math.round(width),
        height: Math.round(height)
    };
}

function readWidgetRect(widget) {
    const r = widget.getBoundingClientRect();
    return {
        left: Math.round(r.left),
        top: Math.round(r.top),
        width: Math.round(widget.offsetWidth || r.width || CODPLUS_AI_DEFAULT_W),
        height: Math.round(widget.offsetHeight || r.height || CODPLUS_AI_DEFAULT_H)
    };
}

function applyCodPlusAiRect(widget, rect) {
    if (!widget || !rect) return;
    widget.style.left = `${rect.left}px`;
    widget.style.top = `${rect.top}px`;
    widget.style.width = `${rect.width}px`;
    if (!isCodPlusAiMinimized) {
        widget.style.height = `${rect.height}px`;
    }
}

function saveCodPlusAiLayout(widget) {
    if (!widget) return;
    try {
        const current = readWidgetRect(widget);
        const heightToSave = isCodPlusAiMinimized && codplusAiRestoreRect
            ? codplusAiRestoreRect.height
            : current.height;
        localStorage.setItem(CODPLUS_AI_LAYOUT_KEY, JSON.stringify({
            left: current.left,
            top: current.top,
            width: current.width,
            height: heightToSave,
            expanded: isCodPlusAiExpanded
        }));
    } catch (e) {}
}

function loadCodPlusAiLayout() {
    try {
        const raw = localStorage.getItem(CODPLUS_AI_LAYOUT_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
    } catch (e) {}
    return null;
}

function updateCodPlusAiExpandBtn() {
    const widget = document.getElementById("codplus-ai-widget");
    const btn = document.getElementById("codplus-ai-expand-btn");
    if (widget) {
        widget.classList.toggle("ai-expanded", isCodPlusAiExpanded);
    }
    if (btn) {
        btn.innerHTML = isCodPlusAiExpanded
            ? '<i class="fa-solid fa-compress"></i>'
            : '<i class="fa-solid fa-expand"></i>';
        btn.title = isCodPlusAiExpanded ? "Eski Boyuta Al" : "Pencereyi Büyüt";
    }
}

function toggleCodPlusAiWidget() {
    const widget = document.getElementById("codplus-ai-widget");
    if (!widget) return;
    if (widget.classList.contains("hidden")) {
        widget.classList.remove("hidden");
        syncAiWidgetIdentity();

        const saved = loadCodPlusAiLayout();
        if (saved) {
            isCodPlusAiExpanded = Boolean(saved.expanded);
            const clamped = clampCodPlusAiRect(saved);
            if (!isCodPlusAiMinimized) {
                codplusAiRestoreRect = clamped;
            }
            applyCodPlusAiRect(widget, clamped);
        } else {
            const defRect = getDefaultCodPlusAiRect();
            applyCodPlusAiRect(widget, defRect);
        }

        updateCodPlusAiExpandBtn();
        initDraggableCodPlusAi();
    } else {
        widget.classList.add("hidden");
    }
}

function minimizeCodPlusAiWidget() {
    const widget = document.getElementById("codplus-ai-widget");
    const body = document.getElementById("codplus-ai-body");
    if (!widget || !body) return;

    if (!isCodPlusAiMinimized) {
        codplusAiRestoreRect = readWidgetRect(widget);
        isCodPlusAiMinimized = true;
        body.style.display = "none";
        widget.style.height = "46px";
        widget.classList.add("ai-minimized");
    } else {
        isCodPlusAiMinimized = false;
        widget.classList.remove("ai-minimized");
        body.style.display = "flex";
        const baseRect = codplusAiRestoreRect || readWidgetRect(widget);
        const clamped = clampCodPlusAiRect({
            left: parseFloat(widget.style.left) || baseRect.left,
            top: parseFloat(widget.style.top) || baseRect.top,
            width: parseFloat(widget.style.width) || baseRect.width,
            height: baseRect.height || CODPLUS_AI_DEFAULT_H
        });
        applyCodPlusAiRect(widget, clamped);
    }
}

function toggleExpandCodPlusAiWidget() {
    const widget = document.getElementById("codplus-ai-widget");
    if (!widget) return;

    if (isCodPlusAiMinimized) {
        minimizeCodPlusAiWidget();
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (!isCodPlusAiExpanded) {
        codplusAiRestoreRect = readWidgetRect(widget);
        const isMobile = vw <= 820;
        const bottomSafe = isMobile ? 68 : 16;
        const expW = Math.min(780, Math.max(240, vw - 20));
        const expH = Math.min(740, Math.max(240, vh - bottomSafe - 16));
        const expandedRect = clampCodPlusAiRect({
            left: Math.round((vw - expW) / 2),
            top: Math.max(8, Math.round((vh - bottomSafe - expH) / 2)),
            width: expW,
            height: expH
        }, vw, vh);
        isCodPlusAiExpanded = true;
        applyCodPlusAiRect(widget, expandedRect);
    } else {
        isCodPlusAiExpanded = false;
        const restoreTarget = codplusAiRestoreRect || getDefaultCodPlusAiRect(vw, vh);
        applyCodPlusAiRect(widget, clampCodPlusAiRect(restoreTarget, vw, vh));
    }

    updateCodPlusAiExpandBtn();
    saveCodPlusAiLayout(widget);
}

function initDraggableCodPlusAi() {
    const widget = document.getElementById("codplus-ai-widget");
    const handle = document.getElementById("codplus-ai-header");
    if (!widget || !handle || widget.dataset.draggableInitialized) return;
    widget.dataset.draggableInitialized = "true";

    let isDragging = false;
    let isResizing = false;
    let resizeDir = "";
    let startX = 0;
    let startY = 0;
    let startRect = null;

    function getClientPoint(e) {
        if (e.touches && e.touches.length === 1) {
            return { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
        return { x: e.clientX, y: e.clientY };
    }

    function beginInteraction() {
        document.body.classList.add("codplus-ai-interacting");
    }

    function finishInteraction() {
        if (!isDragging && !isResizing) return;
        isDragging = false;
        isResizing = false;
        resizeDir = "";
        startRect = null;
        handle.style.cursor = "move";
        document.body.classList.remove("codplus-ai-interacting");
        saveCodPlusAiLayout(widget);
    }

    function startDrag(clientX, clientY, target) {
        if (target.closest(".ai-ctl-btn") || target.closest("button")) return false;
        isDragging = true;
        startX = clientX;
        startY = clientY;
        startRect = readWidgetRect(widget);
        handle.style.cursor = "grabbing";
        beginInteraction();
        return true;
    }

    function moveInteraction(clientX, clientY) {
        if (isDragging && startRect) {
            const dx = clientX - startX;
            const dy = clientY - startY;
            const bottomSafe = window.innerWidth <= 820 ? 68 : 8;
            const maxLeft = Math.max(8, window.innerWidth - widget.offsetWidth - 8);
            const maxTop = Math.max(8, window.innerHeight - widget.offsetHeight - bottomSafe);
            const newLeft = Math.max(8, Math.min(startRect.left + dx, maxLeft));
            const newTop = Math.max(8, Math.min(startRect.top + dy, maxTop));
            widget.style.left = `${Math.round(newLeft)}px`;
            widget.style.top = `${Math.round(newTop)}px`;
            return;
        }

        if (isResizing && startRect) {
            const dx = clientX - startX;
            const dy = clientY - startY;
            const nextRect = computeCodPlusAiResizedRect(startRect, resizeDir, dx, dy);
            applyCodPlusAiRect(widget, nextRect);
        }
    }

    // Başlıktan sürükleme (Fare + Dokunmatik)
    handle.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        if (startDrag(e.clientX, e.clientY, e.target)) {
            e.preventDefault();
        }
    });

    handle.addEventListener("dblclick", (e) => {
        if (e.target.closest(".ai-ctl-btn") || e.target.closest("button")) return;
        toggleExpandCodPlusAiWidget();
    });

    handle.addEventListener("touchstart", (e) => {
        if (e.touches && e.touches.length === 1) {
            const pt = getClientPoint(e);
            if (startDrag(pt.x, pt.y, e.target)) {
                e.preventDefault();
            }
        }
    }, { passive: false });

    // Kenar & Köşe tutamaçlarından yeniden boyutlandırma (Fare + Dokunmatik)
    widget.querySelectorAll(".ai-resize-handle").forEach((grip) => {
        const startResize = (clientX, clientY) => {
            if (isCodPlusAiMinimized) return;
            isResizing = true;
            resizeDir = grip.dataset.resize || "se";
            startX = clientX;
            startY = clientY;
            startRect = readWidgetRect(widget);
            if (isCodPlusAiExpanded) {
                isCodPlusAiExpanded = false;
                updateCodPlusAiExpandBtn();
            }
            beginInteraction();
        };

        grip.addEventListener("mousedown", (e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            startResize(e.clientX, e.clientY);
        });

        grip.addEventListener("touchstart", (e) => {
            if (e.touches && e.touches.length === 1) {
                e.preventDefault();
                e.stopPropagation();
                const pt = getClientPoint(e);
                startResize(pt.x, pt.y);
            }
        }, { passive: false });
    });

    window.addEventListener("mousemove", (e) => {
        if (isDragging || isResizing) {
            moveInteraction(e.clientX, e.clientY);
        }
    });

    window.addEventListener("mouseup", finishInteraction);

    window.addEventListener("touchmove", (e) => {
        if ((isDragging || isResizing) && e.touches && e.touches.length === 1) {
            const pt = getClientPoint(e);
            moveInteraction(pt.x, pt.y);
            e.preventDefault();
        }
    }, { passive: false });

    window.addEventListener("touchend", finishInteraction);
    window.addEventListener("touchcancel", finishInteraction);

    window.addEventListener("resize", () => {
        if (widget.classList.contains("hidden")) return;
        const clamped = clampCodPlusAiRect(readWidgetRect(widget));
        applyCodPlusAiRect(widget, clamped);
    });
}

let codplusConversationHistory = [];
let lessonHintAskCounts = {};
let pendingCodPlusAiMode = null;

function getUserAiRankInfo() {
    const role = (userProfile && userProfile.role) || 'ogrenci';
    const xp = (typeof userXp !== 'undefined' ? userXp : ((userProfile && userProfile.xp) || 0)) || 0;
    if (role === 'danisman') {
        return { rank: 'Danışman', isAdvanced: true, xp };
    }
    const savedLevel = (userProfile && userProfile.level) || 'Çırak';
    let rank = 'Çırak';
    if (xp >= 3500) rank = 'Uzman';
    else if (xp >= 1500) rank = 'Usta';
    else if (xp >= 500) rank = 'Kalfa';
    else if (['Kalfa', 'Usta', 'Uzman'].includes(savedLevel)) rank = savedLevel;

    const isAdvanced = xp >= 500 || ['Kalfa', 'Usta', 'Uzman'].includes(rank);
    return { rank, isAdvanced, xp };
}

function resolveCodPlusAiMode(query = "", explicitMode = null) {
    if (
        explicitMode === "lesson_socratic" ||
        explicitMode === "mentor_clone" ||
        explicitMode === "project_copilot" ||
        explicitMode === "general_assistant"
    ) {
        return explicitMode;
    }
    if (pendingCodPlusAiMode) {
        const chosen = pendingCodPlusAiMode;
        pendingCodPlusAiMode = null;
        return chosen;
    }

    const q = String(query || "").toLowerCase();
    const isMentorRole = !!(userProfile && userProfile.role === "danisman");
    const activeView = (typeof currentActiveView !== "undefined" && currentActiveView) ? currentActiveView : "map";
    const rankInfo = getUserAiRankInfo();
    const hasProjectTrack = !!(userProfile && userProfile.registeredWithProject);

    if (activeView === "lesson") {
        if (/\b(klon|danışman|mentör|mentor|görev dağıt)\b/i.test(q)) {
            return "mentor_clone";
        }
        return "lesson_socratic";
    }

    if (isMentorRole || /\b(klon|danışman|mentör|mentor|revize|onay|görev ata|standart)\b/i.test(q)) {
        return "mentor_clone";
    }

    if ((activeView === "projects" || activeView === "tasks" || activeView === "ide") && (rankInfo.isAdvanced || hasProjectTrack)) {
        return "project_copilot";
    }

    if (rankInfo.isAdvanced && /\b(proje|kod|fonksiyon|api|sql|sorgu|hata|debug|mimari|bileşen|component|nasıl yazarım|örnek kod|geliştir)\b/i.test(q)) {
        return "project_copilot";
    }

    return "general_assistant";
}

function getLessonHintKey(langKey, lessonId) {
    return `${langKey || "html"}:${lessonId || 0}`;
}

function computeLessonHintTier(langKey, lessonId, increment = false) {
    const key = getLessonHintKey(langKey, lessonId);
    const prevAsks = lessonHintAskCounts[key] || 0;
    const nextAsks = increment ? prevAsks + 1 : prevAsks;
    if (increment) lessonHintAskCounts[key] = nextAsks;

    const attempts = (typeof currentLessonAttempts !== "undefined" && currentLessonAttempts > 0) ? currentLessonAttempts : 0;
    const score = Math.max(nextAsks, attempts >= 2 ? 3 : attempts === 1 ? 2 : 1);
    return Math.min(3, Math.max(1, score));
}

function quickAiPrompt(type) {
    const input = document.getElementById("codplus-ai-input");
    if (!input) return;

    const rankInfo = getUserAiRankInfo();
    let explicitMode = null;
    if (type === 'proje_fikri') {
        input.value = "Bana portföyüm için geliştirebileceğim yaratıcı bir proje fikri ve aranan roller önerir misin?";
        explicitMode = (rankInfo.isAdvanced || (userProfile && userProfile.registeredWithProject)) ? 'project_copilot' : 'general_assistant';
    } else if (type === 'kod_ipucu') {
        if (typeof currentActiveView !== "undefined" && currentActiveView === "lesson") {
            input.value = "Aktif dersimdeki kodlama görevini çözmem için bana ipucu verir misin?";
            explicitMode = "lesson_socratic";
        } else {
            input.value = "Projemdeki mimari ve kodlama adımları için teknik destek ve örnek yapı önerir misin?";
            explicitMode = (userProfile && userProfile.role === "danisman") ? "mentor_clone" : "project_copilot";
        }
    } else if (type === 'mentor_tavsiye') {
        input.value = "Bir mentör olarak ekibimi nasıl daha verimli yönetebilir ve arkadaşlarımla proje geliştirebilirim?";
        explicitMode = "mentor_clone";
    } else if (type === 'hangi_dil') {
        input.value = "Sıfırdan başlayan veya uzmanlaşmak isteyen biri için SQL, Python ve C++ dillerinin temel farkları nelerdir?";
        explicitMode = "general_assistant";
    } else if (type === 'mentor_klon') {
        input.value = "Danışmanımızın ekibe verdiği mimari tavsiyeleri, görev kararlarını ve proje standartlarını analiz edip özetler misin?";
        explicitMode = "mentor_clone";
    }
    submitCodPlusAiMessage(explicitMode);
}

function buildEsmaAiContext(mode = null) {
    const activeView = (typeof currentActiveView !== 'undefined' && currentActiveView) ? currentActiveView : 'map';
    const effectiveMode = mode || resolveCodPlusAiMode("", null);
    const isLessonSocratic = (effectiveMode === "lesson_socratic");
    const langKey = getLanguageKey(selectedLang || (userProfile && userProfile.selectedLanguage) || 'html');
    const rankInfo = getUserAiRankInfo();

    const activeCourses = isLessonSocratic
        ? ((typeof getActiveCourseData === 'function') ? getActiveCourseData(langKey) : (courseData || []))
        : [];
    const lesson = (isLessonSocratic && activeCourses && currentLessonId)
        ? activeCourses.find(l => l.id === currentLessonId)
        : null;

    const lessonEditorEl = document.getElementById("lesson-code-editor");
    const ideEditorEl = document.getElementById("code-editor");
    const stripHtml = (s) => String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

    const lessonCatalog = isLessonSocratic && Array.isArray(activeCourses)
        ? activeCourses.map(l => ({
            id: l.id,
            title: l.title,
            unit: l.unit || Math.ceil((l.id || 1) / 10),
            desc: l.desc || '',
            is_mini_project: !!(l.isMiniProject || (l.title && /MİNİ PROJE|BİTİRME PROJESİ/i.test(l.title)))
        }))
        : [];

    let studentCode = '';
    if (isLessonSocratic && lessonEditorEl) {
        studentCode = lessonEditorEl.value;
    } else if (!isLessonSocratic && activeView === 'ide' && ideEditorEl) {
        studentCode = ideEditorEl.value;
    }

    const canProvideCode = !isLessonSocratic && (
        effectiveMode === 'project_copilot' ||
        effectiveMode === 'mentor_clone' ||
        rankInfo.isAdvanced
    );

    let activeProjects = [];
    let activeTasks = [];
    if (effectiveMode === 'mentor_clone' || effectiveMode === 'project_copilot') {
        if (typeof getProjects === 'function') {
            activeProjects = getProjects().slice(0, 8).map(p => ({
                id: p.id,
                title: p.title,
                category: p.category || (p.isCorporate ? 'Kurumsal / Yarışma' : 'Topluluk'),
                tech: p.tech || [],
                manager: p.manager || p.creator || null,
                advisor: p.advisor || null,
                members_count: Array.isArray(p.members) ? p.members.length : 0
            }));
        }
        if (typeof getTasks === 'function') {
            activeTasks = getTasks().slice(0, 12).map(t => ({
                title: t.title,
                project_title: t.projectTitle || '',
                assignee: t.assignee || '',
                tech: t.tech || '',
                status: t.status || '',
                mentor_feedback: t.mentorFeedback || ''
            }));
        }
    }

    return {
        user_id: (userProfile && (userProfile.email || userProfile.username)) || 'guest',
        user_rank: rankInfo.rank,
        is_advanced_user: rankInfo.isAdvanced,
        can_provide_code: canProvideCode,
        active_view: activeView,
        lang_key: langKey,
        lesson_id: isLessonSocratic && lesson ? lesson.id : null,
        lesson_title: isLessonSocratic && lesson ? lesson.title : null,
        lesson_desc: isLessonSocratic && lesson ? lesson.desc : null,
        lesson_task: isLessonSocratic && lesson ? stripHtml(lesson.task || lesson.theory || '') : null,
        lesson_must_include: isLessonSocratic && lesson && Array.isArray(lesson.mustInclude) ? lesson.mustInclude : [],
        is_mini_project: isLessonSocratic ? !!(lesson && (lesson.isMiniProject || (lesson.title && /MİNİ PROJE|BİTİRME PROJESİ/i.test(lesson.title)))) : false,
        student_code: studentCode,
        last_error: ((isLessonSocratic || activeView === 'ide') && window.lastRunCodeState && window.lastRunCodeState.hasError)
            ? window.lastRunCodeState.error
            : null,
        attempts_on_current_lesson: isLessonSocratic && typeof currentLessonAttempts !== 'undefined' ? currentLessonAttempts : 0,
        unlocked_level: typeof unlockedLevel !== 'undefined' ? unlockedLevel : 1,
        xp: rankInfo.xp,
        gems: typeof userGems !== 'undefined' ? userGems : 0,
        weak_topics: getStudentWeaknesses(),
        lesson_catalog: lessonCatalog,
        active_projects: activeProjects,
        active_tasks: activeTasks
    };
}

function submitCodPlusAiMessage(explicitMode = null) {
    const input = document.getElementById("codplus-ai-input");
    const stream = document.getElementById("codplus-ai-chat-stream");
    if (!input || !stream) return;

    const query = input.value.trim();
    if (!query) return;

    const mode = resolveCodPlusAiMode(query, explicitMode);
    const persona = syncAiWidgetIdentity(mode);
    const context = buildEsmaAiContext(mode);
    const lessonKey = getLessonHintKey(context.lang_key, context.lesson_id);
    const hintTier = (mode === "lesson_socratic")
        ? computeLessonHintTier(context.lang_key, context.lesson_id, true)
        : null;

    const scopedHistory = codplusConversationHistory
        .filter(item => item.mode === mode && (mode !== "lesson_socratic" || item.lesson_key === lessonKey))
        .slice(-10)
        .map(item => ({ role: item.role, content: item.content }));

    codplusConversationHistory.push({
        role: "user",
        content: query,
        mode,
        lesson_key: lessonKey,
        timestamp: new Date().toISOString()
    });
    if (codplusConversationHistory.length > 24) {
        codplusConversationHistory = codplusConversationHistory.slice(-24);
    }

    // Kullanıcı mesajı balonu
    const userMsg = document.createElement("div");
    userMsg.className = "ai-msg ai-msg-user";
    userMsg.innerText = query;
    stream.appendChild(userMsg);

    input.value = "";
    stream.scrollTop = stream.scrollHeight;

    // Yazıyor animasyonu simülasyonu
    const botLoading = document.createElement("div");
    botLoading.className = "ai-msg ai-msg-bot";
    botLoading.id = "ai-temp-loading";
    botLoading.innerHTML = `<span style="color:${persona.color};"><i class="fa-solid fa-spinner fa-spin"></i> ${escapeHtml(persona.name)} düşünüyor...</span>`;
    stream.appendChild(botLoading);
    stream.scrollTop = stream.scrollHeight;

    // Esma'nın Yapay Zeka Modelini veya Dahili COD+ AI Motorunu Çalıştır
    setTimeout(async () => {
        const loading = document.getElementById("ai-temp-loading");
        if (loading) loading.remove();

        // 1. Önce Esma'nın eğittiği yapay zeka modeline tam mod/rütbe/kademe/geçmiş sözleşmesiyle sorulur
        const aiResult = await queryEsmaAiModel(query, context, {
            mode,
            persona_name: persona.name,
            hint_tier: hintTier,
            conversation_history: scopedHistory
        });

        let replyHtml = aiResult && aiResult.reply ? aiResult.reply : "";
        let recommendedLessons = (aiResult && Array.isArray(aiResult.recommended_lessons)) ? aiResult.recommended_lessons : [];
        let effectiveTier = (aiResult && aiResult.hint_tier_used) ? aiResult.hint_tier_used : hintTier;

        // 2. Esma'nın API'si yanıt veremezse veya çevrimdışıysa dahili COD+ AI kademeli yanıt üretir
        if (!replyHtml) {
            const fallback = generateCodPlusAiResponse(query, mode, hintTier, context);
            if (fallback && typeof fallback === "object") {
                replyHtml = fallback.reply || "";
                if (Array.isArray(fallback.recommended_lessons)) {
                    recommendedLessons = fallback.recommended_lessons;
                }
            } else {
                replyHtml = String(fallback || "");
            }
        }

        const plainAssistantText = String(replyHtml).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        codplusConversationHistory.push({
            role: "assistant",
            content: plainAssistantText,
            mode,
            lesson_key: lessonKey,
            timestamp: new Date().toISOString()
        });
        if (codplusConversationHistory.length > 24) {
            codplusConversationHistory = codplusConversationHistory.slice(-24);
        }

        let badgeLabel = "COD+ Asistan";
        let badgeColor = "#00f2fe";
        if (mode === "lesson_socratic") {
            badgeLabel = `COD+ Koç · Seviye ${effectiveTier || 1}`;
            badgeColor = "#38bdf8";
        } else if (mode === "mentor_clone") {
            badgeLabel = "COD+ Mentör";
            badgeColor = "#c084fc";
        } else if (mode === "project_copilot") {
            badgeLabel = `COD+ Asistan · Proje Copilot (${escapeHtml(context.user_rank || 'Kalfa+')})`;
            badgeColor = "#34d399";
        }

        const recHtml = recommendedLessons.length > 0
            ? `<div style="margin-top:8px; padding-top:8px; border-top:1px solid rgba(56,189,248,0.2); display:flex; flex-wrap:wrap; gap:6px;">
                <span style="width:100%; font-size:10.5px; color:#94a3b8; font-weight:600;">Tekrar Önerilen Dersler:</span>
                ${recommendedLessons.map(l => `<button type="button" onclick="startLesson(${parseInt(l.id, 10) || 1})" style="background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.35); color:#7dd3fc; font-size:11px; padding:4px 8px; border-radius:8px; cursor:pointer; font-weight:600;">${escapeHtml(l.title || ('Ders ' + l.id))}</button>`).join('')}
               </div>`
            : "";

        const botReply = document.createElement("div");
        botReply.className = "ai-msg ai-msg-bot";
        botReply.innerHTML = `
            <div style="font-size:11px; font-weight:700; color:${badgeColor}; margin-bottom:4px; display:flex; align-items:center; gap:5px;">
                <span>${badgeLabel}</span>
            </div>
            <div class="ai-msg-text">
                ${replyHtml}
            </div>
            ${recHtml}
        `;
        stream.appendChild(botReply);
        stream.scrollTop = stream.scrollHeight;
    }, 600);
}

// ============================================================
// ESMA YAPAY ZEKA MODELİ ENTEGRASYON KÖPRÜSÜ (ESMA AI API BRIDGE)
// ============================================================
let ESMA_AI_ENDPOINT = window.ESMA_AI_ENDPOINT || (
    (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'))
        ? 'http://localhost:5000/api/ai/chat'
        : 'https://cod2026-socratic-ai.onrender.com/api/ai/chat'
);

// Çok adımlı COD+ AI Mentör aksiyonları yalnızca güvenli Backend köprüsüne gider (frontend'de asla dış otomasyon URL/secret bulunmaz)
const CODPLUS_MENTOR_WORKFLOW_ENDPOINT = (
    (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'))
        ? 'http://localhost:5000/api/ai/mentor/workflow'
        : 'https://cod2026-socratic-ai.onrender.com/api/ai/mentor/workflow'
);

function renderCodPlusMentorWorkflowCard(mode, data, isFallback) {
    const safe = (s) => (typeof escapeHtml === 'function' ? escapeHtml(String(s || '')) : String(s || ''));
    const title = safe(data.title || (mode === 'code_review' ? 'COD+ AI Mentör · Detaylı Kod İncelemesi' : 'COD+ AI Mentör · Kişiselleştirilmiş Çalışma Planı'));
    const summary = safe(data.summary || '');
    const modeBadge = isFallback
        ? '<span style="font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(56,189,248,0.14);color:#7dd3fc;border:1px solid rgba(56,189,248,0.3);">Hızlı Yedek Mod</span>'
        : '<span style="font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(192,132,252,0.16);color:#d8b4fe;border:1px solid rgba(192,132,252,0.35);">Çok Adımlı Analiz</span>';

    if (mode === 'code_review') {
        const listHtml = (arr, color, label) => (Array.isArray(arr) && arr.length)
            ? `<div style="margin-top:8px;"><div style="font-size:11px;font-weight:700;color:${color};margin-bottom:4px;">${label}</div><ul style="margin:0;padding-left:16px;font-size:12.5px;line-height:1.55;">${arr.map(x => `<li>${safe(x)}</li>`).join('')}</ul></div>`
            : '';
        return `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
                <strong style="color:#f8fafc;">${title}</strong>${modeBadge}
            </div>
            <p style="margin:0 0 6px;font-size:13px;color:#cbd5e1;">${summary}</p>
            ${listHtml(data.issues, '#fb7185', 'Tespit Edilen Noktalar')}
            ${listHtml(data.performance_tips, '#38bdf8', 'Performans & Temiz Kod')}
            ${listHtml(data.security_tips, '#fbbf24', 'Güvenlik & Sağlamlık')}
            ${listHtml(data.socratic_hints, '#34d399', 'Yönlendirici İpuçları')}
        `;
    }

    const focusHtml = (Array.isArray(data.focus_areas) && data.focus_areas.length)
        ? `<div style="margin:6px 0 8px;display:flex;flex-wrap:wrap;gap:5px;">${data.focus_areas.map(f => `<span style="font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(14,165,233,0.14);border:1px solid rgba(56,189,248,0.3);color:#bae6fd;">${safe(f)}</span>`).join('')}</div>`
        : '';
    const stepsHtml = (Array.isArray(data.steps) && data.steps.length)
        ? `<div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">${data.steps.map(st => `<div style="background:rgba(15,23,42,0.75);border:1px solid rgba(148,163,184,0.18);border-radius:8px;padding:7px 9px;font-size:12.5px;"><strong style="color:#38bdf8;">${safe(st.day || 'Adım')}: ${safe(st.topic || '')}</strong><div style="color:#cbd5e1;margin-top:2px;">${safe(st.action || '')}</div></div>`).join('')}</div>`
        : '';
    const goalHtml = data.weekly_goal
        ? `<div style="margin-top:8px;padding:7px 10px;border-radius:8px;background:rgba(16,185,129,0.12);border:1px solid rgba(52,211,153,0.3);font-size:12px;color:#a7f3d0;"><strong>Haftalık Hedef:</strong> ${safe(data.weekly_goal)}</div>`
        : '';

    return `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
            <strong style="color:#f8fafc;">${title}</strong>${modeBadge}
        </div>
        <p style="margin:0 0 4px;font-size:13px;color:#cbd5e1;">${summary}</p>
        ${focusHtml}${stepsHtml}${goalHtml}
    `;
}

async function runCodPlusMentorWorkflow(mode) {
    const widget = document.getElementById("codplus-ai-widget");
    if (widget && widget.classList.contains("hidden") && typeof toggleCodPlusAiWidget === "function") {
        toggleCodPlusAiWidget();
    }
    const stream = document.getElementById("codplus-ai-chat-stream");
    if (!stream) return;

    const langKey = (typeof getLanguageKey === "function")
        ? getLanguageKey((typeof selectedLang !== "undefined" && selectedLang) || (userProfile && userProfile.selectedLanguage) || "javascript")
        : "javascript";
    const activeEditor = document.getElementById("lesson-code-editor") || document.getElementById("code-editor");
    const editorCode = activeEditor ? String(activeEditor.value || "") : "";
    const curLesson = (typeof courseData !== "undefined" && Array.isArray(courseData))
        ? courseData.find(l => l.id === currentLessonId)
        : null;

    if (mode === "code_review" && !editorCode.trim()) {
        const warn = document.createElement("div");
        warn.className = "ai-msg ai-msg-bot";
        warn.innerHTML = `<div style="font-size:11px;font-weight:700;color:#c084fc;margin-bottom:4px;">COD+ AI Mentör</div><div class="ai-msg-text">Detaylı kod incelemesi için önce ders veya çalışma alanı editörüne kodunuzu yazın.</div>`;
        stream.appendChild(warn);
        stream.scrollTop = stream.scrollHeight;
        return;
    }

    const userLabel = mode === "code_review" ? "Detaylı Kod İncelemesi isteği gönderildi" : "Kişiselleştirilmiş Çalışma Planı isteği gönderildi";
    const uBubble = document.createElement("div");
    uBubble.className = "ai-msg ai-msg-user";
    uBubble.innerText = userLabel;
    stream.appendChild(uBubble);

    const loadingId = "codplus-mentor-wf-loading-" + Date.now();
    const loadingEl = document.createElement("div");
    loadingEl.className = "ai-msg ai-msg-bot";
    loadingEl.id = loadingId;
    loadingEl.innerHTML = `<span style="color:#c084fc;"><i class="fa-solid fa-spinner fa-spin"></i> COD+ AI Mentör çok adımlı analiz hazırlıyor...</span>`;
    stream.appendChild(loadingEl);
    stream.scrollTop = stream.scrollHeight;

    const userEmail = (userProfile && userProfile.email) || "ogrenci@codplus.com";
    const userName = (userProfile && userProfile.name) || "Geliştirici";
    const userLevel = Math.max(1, Number((typeof unlockedLevel !== "undefined" && unlockedLevel) || 1));
    const weaknesses = (typeof studentWeaknesses !== "undefined" && Array.isArray(studentWeaknesses))
        ? studentWeaknesses.slice(0, 6)
        : [];

    const buildClientOfflineFallback = () => {
        const upLang = langKey.toUpperCase();
        if (mode === "code_review") {
            return {
                title: `COD+ AI Mentör · Detaylı Kod İncelemesi (${upLang})`,
                summary: `${userName}, sunucu çevrimdışı olduğu için yerel hızlı inceleme gösteriliyor.`,
                issues: [`Editörde ${editorCode.split('\n').length} satır ${upLang} kodu tarandı; mantık ve kenar durumlarını test et.`],
                performance_tips: ["Gereksiz tekrarları küçük fonksiyonlara bölerek okunabilirliği artır."],
                security_tips: ["Boş/null veya geçersiz girdileri işlem öncesi doğrula."],
                socratic_hints: ["Kodundaki her koşul dalının beklenen çıktıyı üretip üretmediğini adım adım takip edebilir misin?"]
            };
        }
        return {
            title: `COD+ AI Mentör · Kişiselleştirilmiş ${upLang} Çalışma Planı`,
            summary: `${userName}, şu an ${upLang} Ders ${userLevel} seviyesindesin.`,
            focus_areas: [`${upLang} Ders ${userLevel} Tekrarı`, "Hata Ayıklama Pratiği"],
            steps: [
                { day: "1-2. Gün", topic: `${upLang} Temel Pekiştirme`, action: `Ders ${userLevel} görevini kendi kodunla sıfırdan çöz.` },
                { day: "3-4. Gün", topic: "Akran Düellosu", action: `Kendi seviyende 2 kez ${upLang} düellosuna katıl.` },
                { day: "5-7. Gün", topic: "Mini Proje", action: "Ünite sonu mini projesini ipucu almadan tamamla." }
            ],
            weekly_goal: `Bu hafta ${upLang} haritasında en az 3 ders ilerle.`
        };
    };

    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 20000) : null;

    let cardHtml = "";
    try {
        const res = await fetch(CODPLUS_MENTOR_WORKFLOW_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-codplus-user-email": userEmail
            },
            body: JSON.stringify({
                mode,
                user_id: (userProfile && userProfile.id) || userEmail,
                email: userEmail,
                name: userName,
                role: (userProfile && userProfile.role) || "ogrenci",
                language: langKey,
                level: userLevel,
                weaknesses,
                code: mode === "code_review" ? editorCode.slice(0, 6000) : "",
                lesson_title: curLesson ? curLesson.title : "Serbest Çalışma"
            }),
            signal: ctrl ? ctrl.signal : undefined
        });
        if (timer) clearTimeout(timer);

        if (res.status === 429) {
            const errJson = await res.json().catch(() => ({}));
            cardHtml = `<span style="color:#fbbf24;">${escapeHtml(errJson.error || "Çok sık istek gönderildi, lütfen kısa süre sonra tekrar deneyin.")}</span>`;
        } else if (res.ok) {
            const json = await res.json();
            cardHtml = renderCodPlusMentorWorkflowCard(mode, (json && json.data) || buildClientOfflineFallback(), Boolean(json && json.fallback));
        } else {
            cardHtml = renderCodPlusMentorWorkflowCard(mode, buildClientOfflineFallback(), true);
        }
    } catch {
        if (timer) clearTimeout(timer);
        cardHtml = renderCodPlusMentorWorkflowCard(mode, buildClientOfflineFallback(), true);
    }

    const lEl = document.getElementById(loadingId);
    if (lEl) lEl.remove();

    const botEl = document.createElement("div");
    botEl.className = "ai-msg ai-msg-bot";
    botEl.innerHTML = `
        <div style="font-size:11px;font-weight:700;color:#c084fc;margin-bottom:4px;">COD+ AI Mentör</div>
        <div class="ai-msg-text">${cardHtml}</div>
    `;
    stream.appendChild(botEl);
    stream.scrollTop = stream.scrollHeight;
}

async function queryEsmaAiModel(query, context = {}, options = {}) {
    if (!ESMA_AI_ENDPOINT) return null;
    const mode = options.mode || resolveCodPlusAiMode(query);
    const personaName = options.persona_name || getAiPersonaMeta(mode).name;
    const hintTier = (options.hint_tier !== undefined) ? options.hint_tier : (mode === "lesson_socratic" ? computeLessonHintTier(context.lang_key, context.lesson_id, false) : null);
    const conversationHistory = Array.isArray(options.conversation_history) ? options.conversation_history : [];
    const rankInfo = getUserAiRankInfo();

    try {
        const res = await fetch(ESMA_AI_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mode: mode,
                persona_name: personaName,
                user_id: context.user_id || (userProfile && (userProfile.email || userProfile.username)) || 'guest',
                user_rank: context.user_rank || rankInfo.rank,
                can_provide_code: context.can_provide_code !== undefined ? context.can_provide_code : (mode !== 'lesson_socratic' && rankInfo.isAdvanced),
                prompt: query,
                role: (userProfile && userProfile.role) || 'ogrenci',
                user: (userProfile && userProfile.name) || 'Geliştirici',
                language: selectedLang || 'HTML',
                hint_tier: hintTier,
                conversation_history: conversationHistory,
                mentor_advices: getMentorAdvices(),
                mentor_events: (typeof getMentorEvents === 'function') ? getMentorEvents().slice(0, 25) : [],
                context: context
            })
        });
        if (!res.ok) throw new Error("API hatası");
        const data = await res.json();
        const replyText = data.reply || data.response || data.message || null;
        if (!replyText) return null;
        return {
            reply: replyText,
            mode: data.mode || mode,
            hint_tier_used: data.hint_tier_used || hintTier,
            detected_weakness: data.detected_weakness || null,
            recommended_lessons: Array.isArray(data.recommended_lessons) ? data.recommended_lessons : []
        };
    } catch (err) {
        console.warn("Esma AI modeline henüz ulaşılamadı, dahili COD+ AI yanıtı veriliyor:", err);
        return null;
    }
}

function generateCodPlusAiResponse(query, mode = "general_assistant", hintTier = null, context = null) {
    const q = String(query || "").toLowerCase();
    const isMentor = userProfile && userProfile.role === 'danisman';
    const lang = (selectedLang || 'HTML').toUpperCase();
    const ctx = context || buildEsmaAiContext(mode);

    // 1. GÜNLÜK HAYAT, FAL, BURÇ, BOŞ SOHBET FİLTRESİ (TAM ENGELLEME)
    const dailyLifeKeywords = [
        "fal", "kahve", "kahve falı", "burç", "burcum", "horoskop", "astroloji",
        "aşk", "sevgili", "nasılsın", "günlük", "magazin", "rüya", "rüya tabiri",
        "hava durumu", "şans", "dedikodu", "fal bak"
    ];
    if (dailyLifeKeywords.some(kw => q.includes(kw))) {
        return `⛔ <strong>Kapsam Dışı İstek:</strong><br>
        Ben <strong>COD+ Yazılım Mimarisi & Teknik Mentörlük</strong> yapay zekasıyım.<br>
        Kahve falı, burç yorumu, aşk/günlük hayat sohbetleri ve magazin gibi konular çalışma prensiplerim ve teknik odak alanım dışındadır.<br><br>
        💡 <em>Benimle yazılım dilleri, algoritmalar, SQL optimizasyonu, proje görev dağılımları, kod inceleme kriterleri ve danışman standartları hakkında konuşabilirsiniz.</em>`;
    }

    // 1.5 DERS İÇİ KADEMELİ SOKRATİK MOD (1 -> 2 -> 3+)
    if (mode === "lesson_socratic") {
        const tier = hintTier || 1;
        const lessonTitle = ctx.lesson_title || "Aktif Ders";
        const lastErr = ctx.last_error ? `Son hata: <em>${escapeHtml(ctx.last_error)}</em>` : "Henüz çalıştırılmış hata kaydı görünmüyor.";
        const catalog = Array.isArray(ctx.lesson_catalog) ? ctx.lesson_catalog : [];
        const reviewCandidates = [];
        if ((ctx.is_mini_project || (ctx.attempts_on_current_lesson || 0) >= 2 || tier >= 2) && catalog.length > 0) {
            const curId = ctx.lesson_id || 10;
            const prevLessons = catalog.filter(l => !l.is_mini_project && l.id < curId);
            if (prevLessons.length > 0) reviewCandidates.push(prevLessons[0]);
            if (prevLessons.length > 2) reviewCandidates.push(prevLessons[prevLessons.length - 1]);
        }

        if (tier === 1) {
            return {
                reply: `<strong>COD+ Koç · 1. Kademe Yönlendirme (${escapeHtml(lessonTitle)}):</strong><br>
                Yazdığın kodu ve görev açıklamasını karşılaştır: sence şu an hangi yapı veya kapanış eksik olabilir?<br>
                <span style="font-size:11.5px; color:#94a3b8;">${lastErr}</span>`,
                recommended_lessons: []
            };
        }
        if (tier === 2) {
            return {
                reply: `<strong>COD+ Koç · 2. Kademe Kavramsal İpucu (${escapeHtml(lessonTitle)}):</strong><br>
                ${lastErr}<br>
                Editördeki açılış ve kapanış yapılarının doğru eşleştiğinden ve yorum satırının dışına yazdığından emin ol. Sol paneldeki teori kutusunun yalnızca ana fikrine tekrar göz atıp kodu kendin düzenle.`,
                recommended_lessons: reviewCandidates
            };
        }
        return {
            reply: `<strong>COD+ Koç · 3. Kademe Adım Adım Rehber (${escapeHtml(lessonTitle)}):</strong><br>
            1. Önce sol üstteki görev tanımını tek bir gereksinim olarak ayır.<br>
            2. Editörde kullandığın yapıların hem açılışını hem kapanışını aynı blokta tamamla.<br>
            3. Düzenlemeden sonra sağdaki yeşil <strong>Çalıştır</strong> butonuna basıp sonucu doğrula.<br>
            ${ctx.is_mini_project ? '<br>📌 <em>Mini projede takıldığın temel kavramları pekiştirmek için aşağıdaki önceki dersleri tekrar edebilirsin:</em>' : ''}`,
            recommended_lessons: reviewCandidates
        };
    }

    // 1.8 PROJE COPILOT MODU (KALFA / USTA / UZMAN — KOD VE MİMARİ ORTAĞI)
    if (mode === "project_copilot") {
        const projList = Array.isArray(ctx.active_projects) ? ctx.active_projects : [];
        const firstProj = projList[0] ? projList[0].title : "Aktif Projen";
        return `<strong>COD+ Asistan · Proje Copilot (${escapeHtml(ctx.user_rank || 'Kalfa+')}) — Kod &amp; Mimari Desteği:</strong><br>
        <strong>${escapeHtml(firstProj)}</strong> üzerinde birlikte çalışmaya hazırım. Ders kısıtlaması olmadan doğrudan kod üretebilir, API/veritabanı şeması kurabilir veya hata ayıklayabiliriz.<br><br>
        • İstersen yazdığın bileşeni yapıştır, optimize edelim.<br>
        • İstersen ihtiyacın olan modülün adını söyle (ör. <em>"JWT doğrulama middleware'i yaz"</em> veya <em>"SQL tablo ilişkisi kur"</em>), tam kodu birlikte çıkaralım.`;
    }

    // 2. DANIŞMAN KLONU & ÖĞRENİLMİŞ DAVRANIŞLARI TAKLİT ETME
    if (mode === "mentor_clone" || q.includes("klon") || q.includes("danışman") || q.includes("tavsiye") || q.includes("standart") || q.includes("öğren")) {
        const advices = getMentorAdvices();
        const events = (typeof getMentorEvents === "function") ? getMentorEvents() : [];
        let adviceListHtml = "";
        if (advices && advices.length > 0) {
            adviceListHtml = advices.slice(0, 3).map(a =>
                `<li><strong>${escapeHtml(a.topic || 'Mimari Direktif')}:</strong> "${escapeHtml(a.advice)}" <span style="font-size:10px; opacity:0.7;">— ${escapeHtml(a.mentorName)}</span></li>`
            ).join("");
        } else {
            adviceListHtml = `<li>Temiz Kod (Clean Code) standartları, modüler fonksiyon yapısı ve erken hata yakalama.</li>`;
        }

        const eventSummary = events.length > 0
            ? `<div style="margin-top:6px; font-size:11.5px; color:#cbd5e1;">📊 Kaydedilen mentör aksiyonu: <strong>${events.length}</strong> (Son aksiyon: <em>${escapeHtml(events[0].type)}</em> — ${escapeHtml(events[0].task_title || events[0].project_title || '')})</div>`
            : "";

        return `<strong>COD+ Mentör · Öğrenilmiş Mimari Standartlar:</strong><br>
        Danışmanınızın görev atama, onay ve revizyon hareketlerinden öğrendiğim prensipler:<br>
        <ul style="margin: 8px 0 8px 18px; padding:0; font-size:12px; line-height:1.6;">
            ${adviceListHtml}
        </ul>
        ${eventSummary}
        <strong>COD+ Mentör Tavsiyesi:</strong><br>
        <em>"Görevleri teslim etmeden önce kenar durumlarını test edin, fonksiyonları küçük ve tek sorumluluklu tutun ve kodunuzu açıklama notuyla incelemeye gönderin."</em>`;
    }

    // 2.5 KİŞİSELLEŞTİRİLMİŞ ÖĞRENCİ EKSİK TESPİTİ & ZAYIF KONU ANALİZİ
    if (q.includes("eksik") || q.includes("zayıf") || q.includes("takıldım") || q.includes("analiz")) {
        const weaknesses = getStudentWeaknesses();
        if (weaknesses.length > 0) {
            const listHtml = weaknesses.slice(0, 4).map(w =>
                `<li><strong>${escapeHtml(w.lang.toUpperCase())} — ${escapeHtml(w.title)}:</strong> ${w.attempts} kez hata/deneme <span style="opacity:0.75;">(Son hata: ${escapeHtml(w.last_error)})</span></li>`
            ).join("");
            return `📊 <strong>Kişisel Öğrenme & Eksik Tespit Raporun:</strong><br>
            Son denemelerinde en çok zorlandığın başlıklar:<br>
            <ul style="margin: 8px 0 8px 18px; padding:0; font-size:12px; line-height:1.6;">
                ${listHtml}
            </ul>
            💡 <em>İpucu: Önce en çok tekrar eden dersin teori örneğini tekrar inceleyip adım adım ilerlemeni öneririm. Hangi dersin hata mesajını birlikte yorumlayalım?</em>`;
        }
        return `📊 <strong>Kişisel Öğrenme Analizin:</strong><br>
        Şu ana kadar kayıtlı bir tekrar hatan bulunmuyor! Derslerde hata yaptığında veya takıldığında eksiklerini burada takip edip sana özel Sokratik ipuçları sunacağım.`;
    }

    // 3. PROJE VE EKİP ROLLERİ
    if (q.includes("proje") || q.includes("fikri") || q.includes("ekip") || q.includes("rol")) {
        return `💡 <strong>Önerilen Proje Mimarisi:</strong><br>
        <strong>"Gerçek Zamanlı Geliştirici Görev Panosu (Kanban + AI)"</strong><br>
        • <strong>Frontend:</strong> React / HTML5 arayüzü ile sürükle-bırak görev kartları.<br>
        • <strong>Backend & SQL:</strong> Görev durumları, kullanıcı yetkileri ve Transaction yönetimi.<br>
        • <strong>Ekip İhtiyacı:</strong> 1 Frontend Geliştirici, 1 Backend / SQL Uzmanı.<br>
        Menüdeki <strong>Projeler & Ekip</strong> sekmesinden hemen bu projeyi oluşturup arkadaşlarını davet edebilirsin! 🚀`;
    }

    // 4. DİL VE TEKNOLOJİ ÖNERİLERİ
    if (q.includes("dil") || q.includes("hangi")) {
        return `🌐 <strong>Dillerin İşlevleri Özeti:</strong><br>
        • <strong>HTML / CSS / JS:</strong> Tarayıcı ve modern web dünyasının temel yapıtaşıdır.<br>
        • <strong>SQL:</strong> Bankacılık, e-ticaret ve tüm kurumsal verilerin ilişkisel mimarisidir.<br>
        • <strong>Python:</strong> Veri analizi, makine öğrenimi ve hızlı prototipleme kralıdır.<br>
        • <strong>C#:</strong> .NET ekosistemi, kurumsal backend mimarileri ve Unity oyun motoru.<br>
        • <strong>C++:</strong> Yüksek performans, işletim sistemleri, oyun motorları ve bellek yönetimi.`;
    }

    // 5. KODLAMA, HATA VE İPUCU
    if (q.includes("ipucu") || q.includes("hata") || q.includes("kod") || q.includes("görev")) {
        return `🐞 <strong>Kodlama & İpucu Desteği:</strong><br>
        Şu an <strong>${lang}</strong> kulvarındasın. Kod yazarken:<br>
        • Syntax kurallarına ve büyük/küçük harf duyarlılığına dikkat et.<br>
        • Konsol çıktılarını IDE penceresindeki <em>'Canlı Çıktı / Konsol'</em> sekmesinden adım adım gözlemle.<br>
        • Takıldığın yerde <strong>Dijital El Kitabı</strong>'nı açarak resmi örnek kod şablonlarına göz atabilirsin!`;
    }

    return `<strong>COD+ Asistan Teknik Yanıtı:</strong><br>
    Sorun için teşekkürler! ${isMentor ? 'Sayın Danışmanım' : 'Sevgili Geliştirici'}, COD+ platformunda derslerde <strong>COD+ Koç</strong>, proje ve ekip yönetiminde <strong>COD+ Mentör</strong>, genel yazılım ve proje geliştirme sürecinde <strong>COD+ Asistan</strong> olarak yanındayım. Ne üzerinde çalışalım?`;
}

// Tüm modalların (Sohbet, Arkadaşlar, Profil, Proje, Görev, Liderlik vb.) hem çarpı (✕) butonuyla
// hem de modal dışındaki ekrana (boşluğa) sol veya sağ tıklanınca ya da ESC tuşuna basılınca kapanmasını sağlar.
function closeModalOverlayElement(modal) {
    if (!modal || modal.id === "force-password-change-modal") return;
    if (modal.id === "duel-modal" && typeof closeDuelModal === "function") {
        closeDuelModal();
    } else if (modal.id === "codplus-modal" && typeof closeCodPlusModal === "function") {
        closeCodPlusModal();
    } else if (modal.id === "leaderboard-modal" && typeof closeLeaderboardModal === "function") {
        closeLeaderboardModal();
    } else if (modal.id === "hearts-modal" && typeof closeHeartsModal === "function") {
        closeHeartsModal();
    } else {
        modal.classList.add("hidden");
        if (modal.style && modal.style.display === "flex") {
            modal.style.display = "none";
        }
        document.body.style.overflow = "";
    }
}

function setupModalOutsideClickAndEsc() {
    if (window._modalOutsideClickInitialized) return;
    window._modalOutsideClickInitialized = true;

    function handleOutsidePointerDown(e) {
        if (e.target && e.target.classList && e.target.classList.contains("codplus-ide-dialog-overlay")) {
            if (e.type === "contextmenu" || e.button === 2) {
                e.preventDefault();
            }
            closeCodPlusDialog();
            return;
        }

        // 1. Herhangi bir modal overlay arka planına (kartın dışındaki boşluğa) sol veya sağ tıklandıysa kapat
        if (e.target && e.target.classList && e.target.classList.contains("codplus-modal-overlay")) {
            if (e.target.id === "force-password-change-modal") return;
            if (e.type === "contextmenu" || e.button === 2) {
                e.preventDefault();
            }
            closeModalOverlayElement(e.target);
            return;
        }

        // 2. Taşınabilir COD+ AI penceresi açıksa ve dışına (sol veya sağ) tıklandıysa kapat
        const aiWidget = document.getElementById("codplus-ai-widget");
        if (aiWidget && !aiWidget.classList.contains("hidden")) {
            const clickedInsideAi = aiWidget.contains(e.target);
            const clickedTrigger = e.target.closest && e.target.closest("#sidebar-ai-trigger");
            if (!clickedInsideAi && !clickedTrigger) {
                if (e.type === "contextmenu" || e.button === 2) {
                    e.preventDefault();
                }
                aiWidget.classList.add("hidden");
                return;
            }
        }

        // 3. Eğer ana görünüm panellerinden birindeysek (Projeler, Görevler, Dijital Kitap, Serbest IDE)
        // ve ekrandaki boş bir arka plan alanına SAĞ tıklandıysa ana ekrana (Harita/Projeler) dön
        if ((e.type === "contextmenu" || e.button === 2) && currentActiveView && currentActiveView !== "map") {
            const clickedInteractive = e.target.closest && e.target.closest(
                "button, a, input, textarea, select, iframe, pre, code, .project-card, .task-card, .pdf-reader-box, .ide-editor-panel, .ide-output-panel, .ide-lesson-panel, .sidebar, #codplus-ai-widget, .codplus-modal-card, .leaderboard-modal-box, .codplus-ide-dialog-box, .codplus-ide-dialog-overlay"
            );
            if (!clickedInteractive) {
                e.preventDefault();
                goBackToMain();
            }
        }
    }

    document.addEventListener("mousedown", handleOutsidePointerDown);
    document.addEventListener("contextmenu", handleOutsidePointerDown);

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            const ideDialog = document.getElementById("codplus-ide-dialog");
            if (ideDialog && !ideDialog.classList.contains("hidden")) {
                closeCodPlusDialog();
                return;
            }
            const openModals = document.querySelectorAll(".codplus-modal-overlay");
            openModals.forEach(modal => {
                const isVisible = !modal.classList.contains("hidden") && modal.style.display !== "none";
                if (isVisible) {
                    closeModalOverlayElement(modal);
                }
            });
            const aiWidget = document.getElementById("codplus-ai-widget");
            if (aiWidget && !aiWidget.classList.contains("hidden")) {
                aiWidget.classList.add("hidden");
            }
        }
    });
}

// ============================================================
// COD+ MAVİ IDE BİLDİRİM & HATA DOĞRULAMA PANELİ MOTORU
// ============================================================
const _nativeWindowAlert = (typeof window !== "undefined" && typeof window.alert === "function")
    ? window.alert.bind(window)
    : null;

const codplusDialogQueue = [];
let activeDialogOnClose = null;
let activeDialogAiPrompt = null;

function formatIdeDialogText(rawText) {
    const escaped = String(rawText || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    return escaped
        .replace(/`([^`]+)`/g, '<code class="ide-inline-code">$1</code>')
        .replace(/(&lt;([a-zA-Z][a-zA-Z0-9-]*)&gt;[^&\n]*?&lt;\/\2&gt;|&lt;\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^&]*?)?&gt;)/g, '<code class="ide-inline-code">$1</code>')
        .replace(/\b((?:GRP|MNT|TF|PRJ)-[A-Z0-9]+)\b/g, '<code class="ide-inline-code">$1</code>');
}

function parseRawAlertToDialogConfig(rawMessage) {
    const raw = String(rawMessage == null ? "" : rawMessage).trim();
    let kind = "info";
    if (/❌|💔|Hata|Yanlış|Başarısız/i.test(raw)) kind = "error";
    else if (/⚠️|Uyarı|Eksik/i.test(raw)) kind = "warning";
    else if (/🚀|🎉|✅|📋|🎓|👏|Başarıyla|Tebrik|Tamamlandı|Kopyalandı/i.test(raw)) kind = "success";

    const lines = raw.split(/\r?\n/).map(l => l.trim());
    let meta = "";
    let metaLost = false;
    const filteredLines = [];

    for (const line of lines) {
        if (!line) continue;
        if (/^(?:❤️|💔)\s*(?:Can korundu|3 yanlış)/i.test(line)) {
            meta = line.replace(/^[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F\s]+/u, "").trim();
            metaLost = line.includes("💔") || /çıkarıldı|gitti/i.test(line);
        } else {
            filteredLines.push(line);
        }
    }

    const cleanHeading = (s) => s
        .replace(/^[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F\s]+/u, "")
        .replace(/[!.:]+$/, "")
        .trim();

    let title = kind === "error"
        ? "Doğrulama Hatası"
        : kind === "warning"
            ? "Dikkat"
            : kind === "success"
                ? "İşlem Tamamlandı"
                : "Bilgilendirme";
    let errorDetail = "";
    let bodyLines = filteredLines;

    if (filteredLines.length > 1) {
        title = cleanHeading(filteredLines[0]) || title;
        bodyLines = filteredLines.slice(1);
    } else if (filteredLines.length === 1) {
        if (kind === "error" || kind === "warning") {
            errorDetail = filteredLines[0].replace(/^[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F\s]+/u, "").trim();
            bodyLines = [];
        } else {
            bodyLines = [filteredLines[0].replace(/^[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F\s]+/u, "").trim()];
        }
    }

    if ((kind === "error" || kind === "warning") && !errorDetail && bodyLines.length > 0) {
        errorDetail = bodyLines.shift();
    }

    return {
        source: (kind === "error" || kind === "warning") ? "COD+ IDE · Sistem Bildirimi" : "COD+ IDE · Bildirim",
        kind,
        title,
        errorDetail,
        body: bodyLines.join("\n"),
        meta,
        metaLost
    };
}

function renderCodPlusDialogNow(config) {
    const overlay = document.getElementById("codplus-ide-dialog");
    const box = document.getElementById("codplus-ide-dialog-box");
    const sourceEl = document.getElementById("codplus-dialog-source");
    const iconEl = document.getElementById("codplus-dialog-icon");
    const titleEl = document.getElementById("codplus-dialog-title");
    const bodyEl = document.getElementById("codplus-dialog-body");
    const metaEl = document.getElementById("codplus-dialog-meta");
    const aiBtn = document.getElementById("codplus-dialog-ai-btn");
    const okBtn = document.getElementById("codplus-dialog-ok-btn");

    if (!overlay || !box || !titleEl || !bodyEl) return false;

    const kind = config.kind || "info";
    box.className = `codplus-ide-dialog-box kind-${kind}`;

    if (sourceEl) sourceEl.innerText = config.source || "COD+ IDE · Sistem Bildirimi";
    if (titleEl) titleEl.innerText = config.title || "Bilgilendirme";

    if (iconEl) {
        const iconMap = {
            error: '<i class="fa-solid fa-circle-exclamation"></i>',
            warning: '<i class="fa-solid fa-triangle-exclamation"></i>',
            success: '<i class="fa-solid fa-circle-check"></i>',
            info: '<i class="fa-solid fa-circle-info"></i>'
        };
        iconEl.innerHTML = iconMap[kind] || iconMap.info;
    }

    let html = "";
    if (config.errorDetail) {
        const accentClass = kind === "error"
            ? "error-accent"
            : kind === "warning"
                ? "warning-accent"
                : kind === "success"
                    ? "success-accent"
                    : "warning-accent";
        html += `<div class="codplus-dialog-detail ${accentClass}">${formatIdeDialogText(config.errorDetail)}</div>`;
    }
    if (config.body) {
        const paragraphs = String(config.body).split(/\r?\n/).filter(Boolean);
        html += paragraphs.map(p => `<p class="codplus-dialog-text">${formatIdeDialogText(p)}</p>`).join("");
    }
    bodyEl.innerHTML = html;

    if (metaEl) {
        if (config.meta) {
            metaEl.classList.remove("hidden");
            metaEl.classList.toggle("lost", !!config.metaLost);
            metaEl.innerHTML = `<i class="fa-solid ${config.metaLost ? 'fa-heart-crack' : 'fa-heart'}"></i><span>${formatIdeDialogText(config.meta)}</span>`;
        } else {
            metaEl.classList.add("hidden");
            metaEl.innerHTML = "";
        }
    }

    activeDialogAiPrompt = config.aiHintPrompt || null;
    activeDialogOnClose = typeof config.onClose === "function" ? config.onClose : null;

    if (aiBtn) {
        aiBtn.classList.toggle("hidden", !activeDialogAiPrompt);
    }

    overlay.classList.remove("hidden");
    if (okBtn && typeof okBtn.focus === "function") {
        setTimeout(() => { try { okBtn.focus(); } catch (e) {} }, 20);
    }
    return true;
}

function showCodPlusDialog(rawMessage, options = null) {
    const overlay = document.getElementById("codplus-ide-dialog");
    const box = document.getElementById("codplus-ide-dialog-box");
    if (!overlay || !box) {
        const fallbackText = options && (options.errorDetail || options.title || options.body)
            ? [options.title, options.errorDetail, options.body, options.meta].filter(Boolean).join("\n\n")
            : String(rawMessage || "");
        if (_nativeWindowAlert) _nativeWindowAlert(fallbackText);
        return;
    }

    const config = (options && typeof options === "object")
        ? options
        : parseRawAlertToDialogConfig(rawMessage);

    if (!overlay.classList.contains("hidden")) {
        codplusDialogQueue.push(config);
        return;
    }

    renderCodPlusDialogNow(config);
}

function closeCodPlusDialog(skipOnClose = false) {
    const overlay = document.getElementById("codplus-ide-dialog");
    if (overlay) overlay.classList.add("hidden");

    const cb = activeDialogOnClose;
    activeDialogOnClose = null;
    activeDialogAiPrompt = null;

    if (!skipOnClose && typeof cb === "function") {
        try { cb(); } catch (e) {}
    }

    if (codplusDialogQueue.length > 0 && (!overlay || overlay.classList.contains("hidden"))) {
        const nextCfg = codplusDialogQueue.shift();
        renderCodPlusDialogNow(nextCfg);
    }
}

function triggerCodPlusDialogAiHint() {
    const promptToAsk = activeDialogAiPrompt;
    closeCodPlusDialog(true);
    if (!promptToAsk) return;

    const widget = document.getElementById("codplus-ai-widget");
    if (widget && widget.classList.contains("hidden")) {
        toggleCodPlusAiWidget();
    }
    if (typeof isCodPlusAiMinimized !== "undefined" && isCodPlusAiMinimized) {
        minimizeCodPlusAiWidget();
    }
    const input = document.getElementById("codplus-ai-input");
    if (input) {
        input.value = promptToAsk;
        submitCodPlusAiMessage("lesson_socratic");
    }
}

if (typeof window !== "undefined") {
    window.alert = function(msg) {
        showCodPlusDialog(msg);
    };
}

// Sayfa ilk yüklendiğinde profili, arkadaşları ve araçları hazırla
document.addEventListener("DOMContentLoaded", () => {
    initGlobalStarrySky();
    setupModalOutsideClickAndEsc();
    closePdfReader();
    initUserProfile();
    applyCodPlusTheme();
    startHeartRegenTicker();
    applyRoleUI(userProfile.role || 'ogrenci');
    updateFriendsBadge();
    renderProjectInvites();
    initDraggableCodPlusAi();

    // IDE kod editörüne Akıllı Kod Tamamlama (IntelliSense) ve Kopyala-Yapıştır Koruması bağla
    const ideEditor = document.getElementById("code-editor");
    if (ideEditor) {
        setupVsCodeAutocomplete(ideEditor, () => (activeSandboxLang || 'html').toLowerCase());
    }
    setupIdeClipboardProtection();
    setupIdeOutputIdleWatchers();

    // F5 / Sayfa yenilemede: Oturum açıksa landing'e ASLA düşürme, son bulunulan ekranı aç!
    if (userProfile && userProfile.isLoggedIn) {
        const savedView = localStorage.getItem("codplus_active_view") || (userProfile.role === 'danisman' ? 'projects' : 'map');
        if (userProfile.role === 'danisman') {
            startMentorApp();
            if (savedView === 'projects' || savedView === 'tasks') {
                switchView(savedView);
            } else {
                switchView('projects');
            }
        } else {
            startApp();
            if (savedView === 'lesson') {
                const savedLessonId = parseInt(localStorage.getItem("codplus_active_lesson_id"), 10) || unlockedLevel || 1;
                startLesson(savedLessonId);
            } else if (savedView) {
                switchView(savedView);
            }
        }
    }

    // URL davet linki (?mentorInvite=MNT-... veya ?groupInvite=GRP-...) otomatik yakalama
    try {
        const params = new URLSearchParams(window.location.search);
        const mentorInviteCode = params.get("mentorInvite");
        const groupInviteCode = params.get("groupInvite");
        const incomingCode = (mentorInviteCode || groupInviteCode || "").trim().toUpperCase();
        if (incomingCode) {
            const kind = mentorInviteCode ? "mentor" : "group";
            if (userProfile && userProfile.isLoggedIn) {
                handleIncomingInviteLink(incomingCode, kind, "Geliştirici", false);
            } else {
                openAuthView(null, "project");
                if (kind === "mentor") {
                    setProjectRegMode("join-mentor");
                    const mi = document.getElementById("preg-mentor-code");
                    if (mi) mi.value = incomingCode;
                    previewJoinCode("mentor");
                } else {
                    setProjectRegMode("join-team");
                    const gi = document.getElementById("preg-group-code");
                    if (gi) gi.value = incomingCode;
                    previewJoinCode("team");
                }
            }
            if (window.history && window.history.replaceState) {
                window.history.replaceState({}, document.title, window.location.pathname);
            }
        }
    } catch (e) {}
});

// ============================================================
// DOĞAL TÜM EKRAN YILDIZLI GÖKYÜZÜ & İMLEÇ YILDIZ İZİ MOTORU
// ============================================================
function initGlobalStarrySky() {
    const canvas = document.getElementById("global-starry-canvas");
    if (!canvas || canvas.dataset.starryInitialized === "true") return;
    canvas.dataset.starryInitialized = "true";

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars = [];
    let shootingStars = [];
    let cursorStars = [];
    let animFrameId = null;

    // Tam ekran yeniden boyutlandırma
    function resize() {
        width = window.innerWidth || document.documentElement.clientWidth || 1280;
        height = window.innerHeight || document.documentElement.clientHeight || 800;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Minik Parlayıp Sönen Döngülü Yıldızlar Üret (Tüm Arka Planlarda Canlı Twinkle Döngüsü)
    function createNaturalStars(count = 360) {
        stars = [];
        const palette = ['#ffffff', '#ffffff', '#e0f2fe', '#bae6fd', '#fef08a', '#e9d5ff'];
        for (let i = 0; i < count; i++) {
            const isSparkle = Math.random() < 0.16;
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: Math.random() * 1.45 + 0.45,
                minAlpha: Math.random() * 0.15 + 0.08,
                maxAlpha: Math.random() * 0.35 + 0.65,
                // Her yıldız kendi ritminde parlayıp söner (1.5 - 4.5 saniyelik döngüler)
                twinkleSpeed: Math.random() * 0.0028 + 0.0012,
                phase: Math.random() * Math.PI * 2,
                glow: Math.random() * 5 + 2,
                isSparkle: isSparkle,
                sparkleSize: Math.random() * 2.8 + 2.0,
                color: palette[Math.floor(Math.random() * palette.length)]
            });
        }
    }

    // Arada Bir Arka Planda Kayan Yıldız (Shooting Star) Tetikle
    function triggerNaturalShootingStar() {
        if (shootingStars.length >= 2) return;
        const startX = Math.random() * (width * 0.75) + width * 0.2;
        const startY = Math.random() * (height * 0.45) + 15;
        const speed = Math.random() * 6 + 9;
        const angleDeg = -(Math.random() * 18 + 24); // 24-42 derece doğal süzülme açısı
        const angle = (angleDeg * Math.PI) / 180;

        shootingStars.push({
            x: startX,
            y: startY,
            vx: Math.cos(angle) * speed * -1.25,
            vy: Math.sin(angle) * speed * -1,
            length: Math.random() * 85 + 95,
            alpha: 1.0,
            decay: Math.random() * 0.012 + 0.010
        });
    }

    // İlk kayan yıldızı kısa süre sonra göster, ardından düzenli aralıklarla tekrarla
    setTimeout(triggerNaturalShootingStar, 1800);
    setInterval(() => {
        if (document.hidden) return;
        triggerNaturalShootingStar();
        // Bazen çift yıldız kayması efekti
        if (Math.random() < 0.28) {
            setTimeout(triggerNaturalShootingStar, 700);
        }
    }, 4500);

    // ========================================================
    // İMLECİ TAKİP EDEN DOĞAL YILDIZLAR & YILDIZ TOZU (CURSOR TRAIL)
    // ========================================================
    function spawnCursorStar(x, y) {
        if (cursorStars.length > 90) return; // Performans emniyeti
        for (let i = 0; i < 2; i++) {
            cursorStars.push({
                x: x + (Math.random() - 0.5) * 10,
                y: y + (Math.random() - 0.5) * 10,
                vx: (Math.random() - 0.5) * 0.7,
                vy: (Math.random() - 0.5) * 0.7 - 0.2,
                r: Math.random() * 1.6 + 0.8,
                alpha: 1.0,
                decay: Math.random() * 0.024 + 0.016,
                isDiamond: Math.random() < 0.45,
                color: Math.random() < 0.75 ? '#ffffff' : '#e0f2fe'
            });
        }
    }

    window.addEventListener("mousemove", (e) => {
        spawnCursorStar(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener("touchmove", (e) => {
        if (e.touches && e.touches[0]) {
            spawnCursorStar(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: true });

    // Narin 4 Köşeli Yıldız Çiz
    function drawNaturalDiamond(cx, cy, radius, alpha, color) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = color;
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.beginPath();
        const inner = radius * 0.22;
        ctx.moveTo(0, -radius);
        ctx.lineTo(inner, -inner);
        ctx.lineTo(radius, 0);
        ctx.lineTo(inner, inner);
        ctx.lineTo(0, radius);
        ctx.lineTo(-inner, inner);
        ctx.lineTo(-radius, 0);
        ctx.lineTo(-inner, -inner);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    resize();
    createNaturalStars(360);

    function render(time) {
        ctx.clearRect(0, 0, width, height);
        const t = time || performance.now();

        // 1. Döngülü Parlayıp Sönen Gece Gökyüzü Yıldızları (Twinkling Stars)
        for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            const wave = (Math.sin(t * s.twinkleSpeed + s.phase) + 1) * 0.5; // 0..1 arası pürüzsüz döngü
            const currentAlpha = s.minAlpha + wave * (s.maxAlpha - s.minAlpha);
            const scaleFactor = 0.75 + wave * 0.45;

            ctx.save();
            ctx.shadowColor = s.color;
            ctx.shadowBlur = s.glow * (0.6 + wave * 0.7);

            if (s.isSparkle) {
                drawNaturalDiamond(s.x, s.y, s.sparkleSize * scaleFactor, currentAlpha, s.color);
            } else {
                ctx.fillStyle = s.color;
                ctx.globalAlpha = currentAlpha;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r * scaleFactor, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        // 2. Kayan Yıldızlar (Shooting Stars)
        for (let i = shootingStars.length - 1; i >= 0; i--) {
            const ss = shootingStars[i];
            ctx.save();
            const speedMag = Math.hypot(ss.vx, ss.vy) || 1;
            const tailX = ss.x - (ss.vx / speedMag) * ss.length;
            const tailY = ss.y - (ss.vy / speedMag) * ss.length;

            const grad = ctx.createLinearGradient(ss.x, ss.y, tailX, tailY);
            grad.addColorStop(0, `rgba(255, 255, 255, ${ss.alpha})`);
            grad.addColorStop(0.3, `rgba(186, 230, 253, ${ss.alpha * 0.8})`);
            grad.addColorStop(1, 'transparent');

            ctx.strokeStyle = grad;
            ctx.lineWidth = 2.0;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(ss.x, ss.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();

            // Kayan yıldızın parlak baş kısmı
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 10;
            drawNaturalDiamond(ss.x, ss.y, 3.8, ss.alpha, '#ffffff');

            ctx.restore();

            ss.x += ss.vx;
            ss.y += ss.vy;
            ss.alpha -= ss.decay;

            if (ss.alpha <= 0 || ss.x < -100 || ss.y > height + 100) {
                shootingStars.splice(i, 1);
            }
        }

        // 3. İmleci Takip Eden Doğal Yıldız Tozu & Parıltılar
        for (let i = cursorStars.length - 1; i >= 0; i--) {
            const p = cursorStars[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;
            p.r *= 0.985;

            if (p.alpha <= 0 || p.r <= 0.2) {
                cursorStars.splice(i, 1);
                continue;
            }

            if (p.isDiamond) {
                drawNaturalDiamond(p.x, p.y, p.r * 2.2, p.alpha, p.color);
            } else {
                ctx.save();
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.alpha;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        animFrameId = requestAnimationFrame(render);
    }

    window.addEventListener("resize", () => {
        resize();
        createNaturalStars(360);
    });

    animFrameId = requestAnimationFrame(render);
}

// Sayfa zaten yüklenmişse hemen başlat
if (document.readyState === "complete" || document.readyState === "interactive") {
    setupModalOutsideClickAndEsc();
    setTimeout(initGlobalStarrySky, 50);
}






// ============================================================
// COD+ 2026 TANITIM / SHOWCASE EKRANI VE SLAYT KONTROLÜ
// ============================================================
let currentShowcaseSlideIndex = 0;
let showcaseSlideTimer = null;

const showcaseSpeechTexts = [
    "İşte 7 popüler yazılım dili! Tarayıcında anında kodla, ezbercilikten kurtul 🚀",
    "Projen varsa XP bekleme! Grup Kodu ile ekibini topla, ayrı Danışman Linki ile hocanı panelden davet et 🎓",
    "Tek başına kod yazmak sıkıcıdır! 1v1 düelloda arkadaşlarına meydan oku ⚔️",
    "Hata aldığında pes etmek yok! Kodunu satır satır inceler, Türkçe açıklarım 🤖"
];

function switchShowcaseSlide(index, event) {
    if (event) event.stopPropagation();
    currentShowcaseSlideIndex = (index + 4) % 4;

    for (let i = 0; i < 4; i++) {
        const slide = document.getElementById('sc-slide-' + i);
        if (slide) {
            if (i === currentShowcaseSlideIndex) {
                slide.classList.add("active");
            } else {
                slide.classList.remove("active");
            }
        }
    }

    const tabBtns = document.querySelectorAll(".showcase-tab-btn");
    tabBtns.forEach((btn, i) => {
        if (i === currentShowcaseSlideIndex) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });

    const dots = document.querySelectorAll(".sc-dot");
    dots.forEach((dot, i) => {
        if (i === currentShowcaseSlideIndex) {
            dot.classList.add("active");
        } else {
            dot.classList.remove("active");
        }
    });

    const speechEl = document.getElementById("showcase-robot-speech");
    if (speechEl && showcaseSpeechTexts[currentShowcaseSlideIndex]) {
        speechEl.style.opacity = '0';
        setTimeout(() => {
            speechEl.innerText = showcaseSpeechTexts[currentShowcaseSlideIndex];
            speechEl.style.opacity = '1';
        }, 150);
    }

    restartShowcaseTimer();
}

function nextShowcaseSlide(event) {
    if (event) event.stopPropagation();
    switchShowcaseSlide(currentShowcaseSlideIndex + 1, event);
}

function prevShowcaseSlide(event) {
    if (event) event.stopPropagation();
    switchShowcaseSlide(currentShowcaseSlideIndex - 1, event);
}

function startShowcaseTimer() {
    stopShowcaseTimer();
    showcaseSlideTimer = setInterval(() => {
        const showcaseView = document.getElementById("landing-showcase-view");
        if (showcaseView && showcaseView.style.display !== 'none') {
            nextShowcaseSlide();
        }
    }, 6000);
}

function stopShowcaseTimer() {
    if (showcaseSlideTimer) {
        clearInterval(showcaseSlideTimer);
        showcaseSlideTimer = null;
    }
}

function restartShowcaseTimer() {
    startShowcaseTimer();
}

function openAuthView(event, targetTab = null) {
    if (event) event.stopPropagation();
    stopShowcaseTimer();
    const showcaseView = document.getElementById("landing-showcase-view");
    const authView = document.getElementById("landing-auth-view");
    if (showcaseView) showcaseView.style.display = "none";
    if (authView) {
        authView.style.display = "flex";
        authView.style.animation = "fadeInScale 0.35s ease forwards";
    }
    if (targetTab) {
        switchTab(targetTab);
    }
}

function openShowcaseView() {
    const showcaseView = document.getElementById("landing-showcase-view");
    const authView = document.getElementById("landing-auth-view");
    if (authView) authView.style.display = "none";
    if (showcaseView) {
        showcaseView.style.display = "flex";
        showcaseView.style.animation = "fadeInScale 0.35s ease forwards";
    }
    startShowcaseTimer();
}

function handleShowcaseGlobalClick(event) {
    // Eğer tıklanan yer tab butonları, yön butonları, nokta göstergeleri veya özel giriş kartlarıysa genel açmayı engelle
    if (event.target.closest('.showcase-tab-btn, .sc-nav-btn, .sc-dot, .showcase-entry-guide, .btn-showcase-project, .btn-showcase-enter')) {
        return;
    }
    openAuthView(event);
}

// Otomatik slayt rotasyonunu başlat
if (typeof window !== 'undefined') {
    startShowcaseTimer();
}


// ========================================================
//  LIDERLIK TABLOSU & LIG MODAL
// ========================================================

let currentLeaderboardTab   = 'global';
let currentLeaderboardLeague = null;

function openLeaderboardModal() {
    const modal = document.getElementById('leaderboard-modal');
    if (!modal) return;
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    renderLeaderboardMyCard();
    renderLeaderboardList();
}

function closeLeaderboardModal() {
    const modal = document.getElementById('leaderboard-modal');
    if (!modal) return;
    modal.style.display = 'none';
    document.body.style.overflow = '';
}

function switchLeaderboardTab(tab, btn) {
    currentLeaderboardTab = tab;
    document.querySelectorAll('.lb-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderLeaderboardList();
}

function filterLeaderboardByLeague(league, btn) {
    if (currentLeaderboardLeague === league) {
        currentLeaderboardLeague = null;
        document.querySelectorAll('.lb-league-badge').forEach(b => b.classList.remove('active'));
    } else {
        currentLeaderboardLeague = league;
        document.querySelectorAll('.lb-league-badge').forEach(b => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
    }
    renderLeaderboardList();
}

function getLeagueData(xp) {
    if (xp >= 3500) return { name: 'Uzman Ligi', icon: '💎', color: '#a855f7', key: 'uzman', next: null,   nextXp: 3500 };
    if (xp >= 1500) return { name: 'Usta Ligi',  icon: '🥇', color: '#f59e0b', key: 'usta',  next: 3500, nextXp: 3500 };
    if (xp >= 500)  return { name: 'Kalfa Ligi', icon: '🥈', color: '#38bdf8', key: 'kalfa', next: 1500, nextXp: 1500 };
    return                 { name: 'Çırak Ligi', icon: '🥉', color: '#10b981', key: 'cirak', next: 500,  nextXp: 500  };
}

function renderLeaderboardMyCard() {
    const xp     = userProfile.xp   !== undefined ? userProfile.xp   : (userXp  || 0);
    const gems   = userProfile.gems !== undefined ? userProfile.gems : (userGems || 0);
    const streak = userProfile.streak || userStreak || 0;
    const league = getLeagueData(xp);

    const iconEl   = document.getElementById('lb-league-icon');
    const nameEl   = document.getElementById('lb-league-name');
    const barEl    = document.getElementById('lb-xp-bar');
    const labelEl  = document.getElementById('lb-xp-label');
    const xpEl     = document.getElementById('lb-stat-xp');
    const gemsEl   = document.getElementById('lb-stat-gems');
    const streakEl = document.getElementById('lb-stat-streak');

    if (iconEl)   iconEl.textContent  = league.icon;
    if (nameEl)   nameEl.textContent  = league.name;
    if (nameEl)   nameEl.style.color  = league.color;
    if (xpEl)     xpEl.textContent    = xp.toLocaleString('tr-TR');
    if (gemsEl)   gemsEl.textContent  = gems.toLocaleString('tr-TR');
    if (streakEl) streakEl.textContent= streak;

    if (barEl && labelEl) {
        const prevXp = league.key === 'cirak' ? 0 : (league.key === 'kalfa' ? 500 : (league.key === 'usta' ? 1500 : 3500));
        const nextXp = league.next || prevXp;
        const progress = league.next
            ? Math.min(100, Math.round(((xp - prevXp) / (nextXp - prevXp)) * 100))
            : 100;
        barEl.style.width = progress + '%';
        barEl.style.background = `linear-gradient(90deg, ${league.color}, #fcd34d)`;
        labelEl.textContent = league.next
            ? `${xp.toLocaleString('tr-TR')} / ${league.nextXp.toLocaleString('tr-TR')} XP — Sıradaki: ${league.nextXp - xp} XP kaldı`
            : `${xp.toLocaleString('tr-TR')} XP — Maksimum Liga!`;
    }
}

function buildLeaderboardData(tab) {
    const myName   = userProfile.username || userProfile.name || 'Sen';
    const myXp     = userProfile.xp   !== undefined ? userProfile.xp   : (userXp  || 350);
    const myGems   = userProfile.gems !== undefined ? userProfile.gems : (userGems || 120);
    const myAvatar = userProfile.avatar || '🧑‍💻';
    const myLeague = getLeagueData(myXp);

    // Simulated peer pool
    const pool = [
        { name: 'Zeynep K.',    xp: 4200, gems: 860, avatar: '👩‍💻', league: 'uzman' },
        { name: 'Emre Yılmaz',  xp: 3750, gems: 710, avatar: '👨‍💻', league: 'uzman' },
        { name: 'Selin Akar',   xp: 2900, gems: 540, avatar: '🧑‍🚀', league: 'usta'  },
        { name: 'Berk Demir',   xp: 2100, gems: 390, avatar: '🤖',    league: 'usta'  },
        { name: 'Ayşe Çelik',  xp: 1650, gems: 310, avatar: '🥷',    league: 'usta'  },
        { name: 'Murat Şahin',  xp:  980, gems: 180, avatar: '🐱',    league: 'kalfa' },
        { name: 'Nisa Yıldız',  xp:  720, gems: 130, avatar: '👩‍🔬', league: 'kalfa' },
        { name: 'Kerem Arslan', xp:  550, gems:  90, avatar: '🦊',    league: 'kalfa' },
        { name: 'Elif Kaya',    xp:  380, gems:  60, avatar: '🌟',    league: 'cirak' },
        { name: 'Ali Vural',    xp:  210, gems:  30, avatar: '🎯',    league: 'cirak' },
    ];

    // Friends tab: include actual friends
    let entries = [];
    if (tab === 'friends' && userProfile.friends && userProfile.friends.length > 0) {
        entries = userProfile.friends.map(fr => ({
            name:   fr.name,
            xp:     fr.xp    || Math.floor(Math.random() * 1200) + 100,
            gems:   Math.floor((fr.xp || 200) * 0.18),
            avatar: fr.avatar || '👤',
            league: getLeagueData(fr.xp || 200).key
        }));
    } else if (tab === 'weekly') {
        entries = pool.map(p => ({
            ...p,
            xp: Math.floor(p.xp * 0.04 + Math.random() * 120)
        }));
    } else {
        entries = [...pool];
    }

    // Insert the current user
    const myEntry = { name: myName + ' (Sen)', xp: tab === 'weekly' ? Math.floor(myXp * 0.04) : myXp, gems: myGems, avatar: myAvatar, league: myLeague.key, isMe: true };
    entries.push(myEntry);

    // Sort descending by XP
    entries.sort((a, b) => b.xp - a.xp);
    return entries;
}

function renderLeaderboardList() {
    const listEl = document.getElementById('lb-list');
    if (!listEl) return;

    let data = buildLeaderboardData(currentLeaderboardTab);

    // League filter
    if (currentLeaderboardLeague) {
        data = data.filter(e => e.league === currentLeaderboardLeague);
    }

    if (data.length === 0) {
        listEl.innerHTML = '<div style="text-align:center;color:#475569;padding:30px 0;font-size:13px;">Bu ligde henüz kullanıcı yok.</div>';
        return;
    }

    const rankIcons = ['🥇', '🥈', '🥉'];
    const rankClasses = ['gold', 'silver', 'bronze'];

    listEl.innerHTML = data.map((entry, idx) => {
        const league = getLeagueData(entry.xp);
        const rankDisplay = idx < 3
            ? `<span class="lb-row-rank ${rankClasses[idx]}">${rankIcons[idx]}</span>`
            : `<span class="lb-row-rank">#${idx + 1}</span>`;
        const eqFrame = (entry.isMe && typeof shopState !== 'undefined' && shopState.equippedFrame) ? SHOP_FRAMES[shopState.equippedFrame] : null;
        const titleChip = eqFrame
            ? `<span class="user-title-chip" style="background:${eqFrame.color}22; color:${eqFrame.color}; border:1px solid ${eqFrame.color}55;">${eqFrame.icon} ${eqFrame.name}</span>`
            : '';
        return `
        <div class="lb-row${entry.isMe ? ' lb-row-me' : ''}${eqFrame ? ' frame-' + eqFrame.id : ''}">
            ${rankDisplay}
            <span class="lb-row-avatar">${entry.avatar}</span>
            <div class="lb-row-info">
                <div class="lb-row-name">${entry.name}${titleChip}</div>
                <div class="lb-row-league" style="color:${league.color}">${league.icon} ${league.name}</div>
            </div>
            <div class="lb-row-xp"><i class="fa-solid fa-star" style="color:#f59e0b;font-size:10px;"></i> ${entry.xp.toLocaleString('tr-TR')} XP</div>
        </div>`;
    }).join('');
}

// ========================================================
//  END LIDERLIK TABLOSU & LIG MODAL
// ========================================================


// ========================================================
//  iOS / APPLE STYLE GLOBAL EMOJI ENGINE
// ========================================================
const IOS_EMOJI_CDN_BASE = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/';
const IOS_EMOJI_EXACT_MAP = {
    '2694': '2694-fe0f.png',
    '2699': '2699-fe0f.png',
    '2709': '2709-fe0f.png',
    '2714': '2714-fe0f.png',
    '2716': '2716-fe0f.png',
    '2744': '2744-fe0f.png',
    '2764': '2764-fe0f.png',
    '1f3db': '1f3db-fe0f.png',
    '1f6e1': '1f6e1-fe0f.png',
    '23f1': '23f1-fe0f.png',
    '26a0': '26a0-fe0f.png',
    '267b': '267b-fe0f.png',
    '1f9b8-200d-2642': '1f9b8-200d-2642-fe0f.png',
    '1f6e0': '1f6e0-fe0f.png',
    '1f441': '1f441-fe0f.png',
    '1f3f7': '1f3f7-fe0f.png',
    '1f321': '1f321-fe0f.png'
};
const IOS_EMOJI_REGEX = /(?:\p{Regional_Indicator}{2}|[#*0-9]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*)/gu;
const IOS_EMOJI_SKIP_TAGS = new Set([
    'SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE',
    'NOSCRIPT', 'OPTION', 'SELECT', 'TITLE', 'SVG', 'IFRAME', 'CANVAS'
]);
let _iosEmojiBusy = false;

function getIosEmojiImageUrl(emoji) {
    if (!emoji) return '';
    const hexParts = Array.from(String(emoji)).map(ch => ch.codePointAt(0).toString(16).toLowerCase());
    if (hexParts.includes('20e3')) {
        const base = hexParts.filter(h => h !== 'fe0f' && h !== '20e3').join('-');
        return IOS_EMOJI_CDN_BASE + `${base}-fe0f-20e3.png`;
    }
    const noFeKey = hexParts.filter(h => h !== 'fe0f').join('-');
    const filename = IOS_EMOJI_EXACT_MAP[noFeKey] || (noFeKey + '.png');
    return IOS_EMOJI_CDN_BASE + filename;
}

function shouldSkipIosEmojiParent(el) {
    let cur = el;
    while (cur && cur.nodeType === 1) {
        if (IOS_EMOJI_SKIP_TAGS.has(cur.tagName)) return true;
        if (cur.isContentEditable) return true;
        if (typeof cur.matches === 'function' && cur.matches('#lesson-code-editor, #code-editor, #lesson-output-console, #sandbox-output-console, .no-ios-emoji')) {
            return true;
        }
        cur = cur.parentElement;
    }
    return false;
}

function createIosEmojiImg(emoji) {
    const img = document.createElement('img');
    img.className = 'ios-emoji';
    img.src = getIosEmojiImageUrl(emoji);
    img.alt = emoji;
    img.draggable = false;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.setAttribute('aria-label', emoji);
    img.onerror = function () {
        if (!this.dataset.fe0fTried) {
            this.dataset.fe0fTried = '1';
            if (this.src.endsWith('-fe0f.png')) {
                this.src = this.src.replace(/-fe0f\.png$/, '.png');
                return;
            }
            if (this.src.endsWith('.png')) {
                this.src = this.src.replace(/\.png$/, '-fe0f.png');
                return;
            }
        }
        if (this.parentNode) {
            this.parentNode.replaceChild(document.createTextNode(emoji), this);
        }
    };
    return img;
}

function convertIosEmojiTextNode(textNode) {
    if (!textNode || textNode.nodeType !== 3) return;
    const text = textNode.nodeValue;
    if (!text) return;
    IOS_EMOJI_REGEX.lastIndex = 0;
    if (!IOS_EMOJI_REGEX.test(text)) return;
    const parent = textNode.parentElement;
    if (!parent || shouldSkipIosEmojiParent(parent)) return;

    IOS_EMOJI_REGEX.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let lastIdx = 0;
    let match;
    while ((match = IOS_EMOJI_REGEX.exec(text)) !== null) {
        if (match.index > lastIdx) {
            frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
        }
        frag.appendChild(createIosEmojiImg(match[0]));
        lastIdx = match.index + match[0].length;
    }
    if (lastIdx < text.length) {
        frag.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
    if (textNode.parentNode) {
        textNode.parentNode.replaceChild(frag, textNode);
    }
}

function renderIosEmojisInNode(root) {
    if (_iosEmojiBusy || typeof document === 'undefined' || !root || typeof document.createTreeWalker !== 'function' || typeof NodeFilter === 'undefined') {
        return;
    }
    _iosEmojiBusy = true;
    try {
        if (root.nodeType === 3) {
            convertIosEmojiTextNode(root);
            return;
        }
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        const textNodes = [];
        let node;
        while ((node = walker.nextNode())) {
            textNodes.push(node);
        }
        for (let i = 0; i < textNodes.length; i++) {
            convertIosEmojiTextNode(textNodes[i]);
        }
    } finally {
        _iosEmojiBusy = false;
    }
}

function initIosEmojiEngine() {
    if (typeof document === 'undefined' || !document.body || typeof document.createTreeWalker !== 'function' || typeof NodeFilter === 'undefined') {
        return;
    }
    renderIosEmojisInNode(document.body);
    if (typeof MutationObserver === 'function' && !window._iosEmojiObserver) {
        window._iosEmojiObserver = new MutationObserver(mutations => {
            if (_iosEmojiBusy) return;
            for (let i = 0; i < mutations.length; i++) {
                const m = mutations[i];
                if (m.type === 'characterData') {
                    renderIosEmojisInNode(m.target);
                } else if (m.addedNodes && m.addedNodes.length) {
                    for (let j = 0; j < m.addedNodes.length; j++) {
                        const added = m.addedNodes[j];
                        if (added.nodeType === 1 && added.classList && added.classList.contains('ios-emoji')) continue;
                        renderIosEmojisInNode(added);
                    }
                }
            }
        });
        window._iosEmojiObserver.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true
        });
    }
}

if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initIosEmojiEngine);
    } else {
        initIosEmojiEngine();
    }
}

/* =========================================================================
   COD+ PROJE KOD, COMMIT & CANLI SİSTEM ÖNİZLEME MERKEZİ (GITHUB REST API)
   ========================================================================= */
let activePreviewProjectId = null;
let activePreviewGitHubPath = "";
let activePreviewOpenFilePath = "";
let activePreviewTab = "files";

function sanitizeExternalUrl(rawUrl) {
    const str = String(rawUrl || "").trim();
    if (!str) return "";
    try {
        const candidate = /^https?:\/\//i.test(str) ? str : ("https://" + str);
        const parsed = new URL(candidate);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
            return parsed.href;
        }
    } catch (e) {}
    return "";
}

function parseGitHubRepoUrl(rawUrl) {
    const str = String(rawUrl || "").trim();
    if (!str) return null;
    // "owner/repo" kısa formatını da destekle
    const shortMatch = str.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/);
    if (shortMatch) {
        return { owner: shortMatch[1], repo: shortMatch[2], branch: null, subpath: "" };
    }
    try {
        const candidate = /^https?:\/\//i.test(str) ? str : ("https://" + str);
        const u = new URL(candidate);
        if (!/(^|\.)github\.com$/i.test(u.hostname)) return null;
        const parts = u.pathname.replace(/^\/+|\/+$/g, "").split("/");
        if (parts.length < 2) return null;
        const owner = parts[0];
        const repo = parts[1].replace(/\.git$/i, "");
        if (!owner || !repo) return null;
        let branch = null;
        let subpath = "";
        if ((parts[2] === "tree" || parts[2] === "blob") && parts[3]) {
            branch = decodeURIComponent(parts[3]);
            if (parts.length > 4) {
                subpath = parts.slice(4).map(p => {
                    try { return decodeURIComponent(p); } catch (e) { return p; }
                }).join("/");
            }
        }
        return { owner, repo, branch, subpath };
    } catch (e) {
        return null;
    }
}

function decodeGitHubBase64Utf8(base64Str) {
    const clean = String(base64Str || "").replace(/\s+/g, "");
    if (!clean) return "";
    if (typeof atob === "function") {
        const binary = atob(clean);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        if (typeof TextDecoder === "function") {
            return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
        }
        try {
            return decodeURIComponent(escape(binary));
        } catch (e) {
            return binary;
        }
    }
    if (typeof Buffer !== "undefined") {
        return Buffer.from(clean, "base64").toString("utf8");
    }
    return "";
}

function updateProjectWorkspaceHeaderLinks(proj) {
    const ghLink = document.getElementById("pwp-open-github-link");
    const sbLink = document.getElementById("pwp-open-stackblitz-link");
    const liveLink = document.getElementById("pwp-open-live-link");

    const parsed = parseGitHubRepoUrl(proj.repoUrl);
    if (ghLink) {
        if (parsed) {
            ghLink.href = `https://github.com/${parsed.owner}/${parsed.repo}`;
            ghLink.style.display = "inline-flex";
        } else {
            ghLink.style.display = "none";
        }
    }
    if (sbLink) {
        if (parsed) {
            sbLink.href = `https://stackblitz.com/github/${parsed.owner}/${parsed.repo}`;
            sbLink.style.display = "inline-flex";
        } else {
            sbLink.style.display = "none";
        }
    }
    const cleanLive = sanitizeExternalUrl(proj.liveUrl);
    if (liveLink) {
        if (cleanLive) {
            liveLink.href = cleanLive;
            liveLink.style.display = "inline-flex";
        } else {
            liveLink.style.display = "none";
        }
    }
}

function openSelectedProjectWorkspacePreview() {
    const projSelect = document.getElementById("tasks-project-filter");
    const selectedId = projSelect ? projSelect.value : "all";
    const projects = getProjects();
    if (!projects.length) {
        alert("Henüz görüntülenecek bir proje bulunamadı.");
        return;
    }
    const target = (selectedId && selectedId !== "all")
        ? (projects.find(p => p.id === selectedId) || projects[0])
        : projects[0];
    openProjectWorkspacePreview(target.id);
}

function openProjectWorkspacePreview(projId, initialTab = "files") {
    const projects = getProjects();
    const proj = projects.find(p => p.id === projId);
    if (!proj) {
        alert("Proje bulunamadı.");
        return;
    }
    activePreviewProjectId = proj.id;
    activePreviewGitHubPath = "";

    const modal = document.getElementById("project-workspace-preview-modal");
    if (!modal) return;

    const titleEl = document.getElementById("pwp-project-title");
    const metaEl = document.getElementById("pwp-project-meta");
    const repoInput = document.getElementById("pwp-repo-input");
    const liveInput = document.getElementById("pwp-live-input");
    const statusEl = document.getElementById("pwp-url-status");

    if (titleEl) titleEl.innerText = proj.title;
    if (metaEl) metaEl.innerText = `Yönetici: ${proj.manager || proj.creator || '-'} · Teknolojiler: ${(proj.tech || []).join(', ') || 'Genel'}`;
    if (repoInput) repoInput.value = proj.repoUrl || "";
    if (liveInput) liveInput.value = proj.liveUrl || "";
    if (statusEl) {
        const parsed = parseGitHubRepoUrl(proj.repoUrl);
        if (parsed) {
            statusEl.style.color = "#6ee7b7";
            statusEl.innerText = `✓ Bağlı GitHub Deposu: ${parsed.owner}/${parsed.repo}`;
        } else {
            statusEl.style.color = "#94a3b8";
            statusEl.innerText = "GitHub repo linkinizi (herkese açık / public) ve varsa canlı site linkinizi yapıştırıp kaydedin.";
        }
    }

    updateProjectWorkspaceHeaderLinks(proj);
    modal.classList.remove("hidden");
    switchProjectWorkspaceTab(initialTab);
    loadProjectWorkspaceData(proj);
}

function closeProjectWorkspacePreview() {
    const modal = document.getElementById("project-workspace-preview-modal");
    if (modal) modal.classList.add("hidden");
}

function switchProjectWorkspaceTab(tab) {
    activePreviewTab = tab;
    const tabs = ["files", "commits", "live"];
    tabs.forEach(t => {
        const btn = document.getElementById("pwp-tab-" + t);
        const pane = document.getElementById("pwp-pane-" + t);
        const active = (t === tab);
        if (pane) pane.style.display = active ? "block" : "none";
        if (btn) {
            btn.style.borderColor = active ? "#38bdf8" : "var(--glass-border)";
            btn.style.background = active ? "rgba(56,189,248,0.18)" : "rgba(255,255,255,0.04)";
            btn.style.color = active ? "#e0f2fe" : "#cbd5e1";
            btn.style.fontWeight = active ? "700" : "600";
        }
    });
}

function saveProjectWorkspaceUrls() {
    if (!activePreviewProjectId) return;
    const repoInput = document.getElementById("pwp-repo-input");
    const liveInput = document.getElementById("pwp-live-input");
    const statusEl = document.getElementById("pwp-url-status");

    const rawRepo = repoInput ? repoInput.value.trim() : "";
    const rawLive = liveInput ? liveInput.value.trim() : "";

    if (rawRepo && !parseGitHubRepoUrl(rawRepo)) {
        if (statusEl) {
            statusEl.style.color = "#fda4af";
            statusEl.innerText = "⚠️ Geçerli bir GitHub repo adresi girin (örn: https://github.com/kullanici/proje).";
        }
        return;
    }
    if (rawLive && !sanitizeExternalUrl(rawLive)) {
        if (statusEl) {
            statusEl.style.color = "#fda4af";
            statusEl.innerText = "⚠️ Geçerli bir https:// canlı site veya tasarım linki girin.";
        }
        return;
    }

    const projects = getProjects();
    const idx = projects.findIndex(p => p.id === activePreviewProjectId);
    if (idx === -1) return;

    const parsed = parseGitHubRepoUrl(rawRepo);
    if (parsed) {
        projects[idx].repoUrl = parsed.subpath
            ? `https://github.com/${parsed.owner}/${parsed.repo}/tree/${parsed.branch || 'main'}/${parsed.subpath}`
            : `https://github.com/${parsed.owner}/${parsed.repo}`;
    } else {
        projects[idx].repoUrl = "";
    }
    projects[idx].liveUrl = sanitizeExternalUrl(rawLive);
    saveProjects(projects);
    renderProjects();

    if (repoInput) repoInput.value = projects[idx].repoUrl;
    if (liveInput) liveInput.value = projects[idx].liveUrl;
    if (statusEl) {
        statusEl.style.color = "#6ee7b7";
        statusEl.innerText = "✓ Proje bağlantıları kaydedildi ve veriler yenileniyor...";
    }

    activePreviewGitHubPath = "";
    updateProjectWorkspaceHeaderLinks(projects[idx]);
    loadProjectWorkspaceData(projects[idx]);
}

function refreshCurrentProjectGitHubFiles() {
    const proj = getProjects().find(p => p.id === activePreviewProjectId);
    if (!proj) return;
    const parsed = parseGitHubRepoUrl(proj.repoUrl);
    if (parsed) {
        pwpCacheClearForRepo(parsed.owner, parsed.repo);
        loadGitHubRepoContents(parsed.owner, parsed.repo, activePreviewGitHubPath, true);
    }
}

function goBackProjectGitHubFolder() {
    const proj = getProjects().find(p => p.id === activePreviewProjectId);
    if (!proj) return;
    const parsed = parseGitHubRepoUrl(proj.repoUrl);
    if (!parsed || !activePreviewGitHubPath) return;
    const parentPath = activePreviewGitHubPath.includes("/")
        ? activePreviewGitHubPath.slice(0, activePreviewGitHubPath.lastIndexOf("/"))
        : "";
    loadGitHubRepoContents(parsed.owner, parsed.repo, parentPath);
}

function loadProjectWorkspaceData(proj) {
    const parsed = parseGitHubRepoUrl(proj.repoUrl);
    const fileListEl = document.getElementById("pwp-file-list");
    const breadcrumbEl = document.getElementById("pwp-breadcrumb");
    const codeViewer = document.getElementById("pwp-code-viewer");
    const codeTitle = document.getElementById("pwp-code-filename");
    const codeSize = document.getElementById("pwp-code-filesize");
    const rawLink = document.getElementById("pwp-code-raw-link");

    if (codeTitle) codeTitle.innerText = "Dosya seçilmedi";
    if (codeSize) codeSize.innerText = "";
    if (rawLink) rawLink.style.display = "none";
    if (codeViewer) codeViewer.textContent = "// Soldaki listeden bir dosya seçerek kaynak kodunu doğrudan burada inceleyebilirsiniz.";

    if (parsed) {
        const startPath = parsed.subpath || "";
        loadGitHubRepoContents(parsed.owner, parsed.repo, startPath);
        loadGitHubRepoCommits(parsed.owner, parsed.repo, proj.id);
    } else {
        if (breadcrumbEl) breadcrumbEl.innerHTML = `<span style="color:#94a3b8;">Repo bağlı değil</span>`;
        if (fileListEl) {
            fileListEl.innerHTML = `<div style="padding:18px; text-align:center; color:#94a3b8; font-size:12.5px; line-height:1.5;">Bu projeye henüz GitHub deposu eklenmedi.<br/>Yukarıdaki kutuya <strong>https://github.com/kullanici/proje</strong> adresini yapıştırıp <strong>Bağlantıları Kaydet</strong> butonuna basın.</div>`;
        }
        renderProjectCommitsAndTasks([], proj.id, null);
    }

    renderProjectLivePreview(proj.liveUrl, proj.repoUrl);
}

/* --- 15 Dakikalık Önbellek + Limitsiz jsDelivr GitHub Motoru (0 API Kotası) --- */
const _pwpMemCache = new Map();
const PWP_CACHE_TTL_MS = 15 * 60 * 1000;

function pwpCacheGet(key) {
    const now = Date.now();
    const mem = _pwpMemCache.get(key);
    if (mem && (now - mem.ts) < PWP_CACHE_TTL_MS) return mem.data;
    try {
        const raw = sessionStorage.getItem("codplus_pwp_" + key);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && (now - parsed.ts) < PWP_CACHE_TTL_MS) {
                _pwpMemCache.set(key, parsed);
                return parsed.data;
            }
        }
    } catch (e) {}
    return null;
}

function pwpCacheSet(key, data) {
    const entry = { ts: Date.now(), data };
    _pwpMemCache.set(key, entry);
    try {
        sessionStorage.setItem("codplus_pwp_" + key, JSON.stringify(entry));
    } catch (e) {}
}

function pwpCacheClearForRepo(owner, repo) {
    const prefix = `${owner}/${repo}`.toLowerCase();
    for (const k of Array.from(_pwpMemCache.keys())) {
        if (k.toLowerCase().includes(prefix)) _pwpMemCache.delete(k);
    }
    try {
        for (let i = sessionStorage.length - 1; i >= 0; i--) {
            const sk = sessionStorage.key(i);
            if (sk && sk.startsWith("codplus_pwp_") && sk.toLowerCase().includes(prefix)) {
                sessionStorage.removeItem(sk);
            }
        }
    } catch (e) {}
}

async function fetchUnlimitedGitHubTree(owner, repo, preferredBranch = null, forceRefresh = false) {
    const cacheKey = `tree:${owner}/${repo}`;
    if (!forceRefresh) {
        const cached = pwpCacheGet(cacheKey);
        if (cached) return cached;
    }
    const candidates = [];
    if (preferredBranch) candidates.push(preferredBranch);
    if (!candidates.includes("main")) candidates.push("main");
    if (!candidates.includes("master")) candidates.push("master");

    for (const br of candidates) {
        try {
            const url = `https://data.jsdelivr.com/v1/packages/gh/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}@${encodeURIComponent(br)}`;
            const res = await fetch(url);
            if (res.ok) {
                const json = await res.json();
                if (json && Array.isArray(json.files)) {
                    const result = { branch: br, files: json.files, source: "jsdelivr" };
                    pwpCacheSet(cacheKey, result);
                    return result;
                }
            }
        } catch (e) {}
    }
    return null;
}

function listJsDelivrDirEntries(treeFiles, path = "") {
    const parts = path ? path.split("/").filter(Boolean) : [];
    let current = treeFiles;
    for (const seg of parts) {
        const dir = (current || []).find(n => n.type === "directory" && n.name === seg);
        if (!dir) return null;
        current = dir.files || [];
    }
    return (current || []).map(node => ({
        name: node.name,
        path: path ? `${path}/${node.name}` : node.name,
        type: node.type === "directory" ? "dir" : "file",
        size: typeof node.size === "number" ? node.size : null
    }));
}

function collectHtmlPathsFromJsDelivrTree(treeFiles, prefix = "") {
    let out = [];
    for (const node of (treeFiles || [])) {
        const p = prefix ? `${prefix}/${node.name}` : node.name;
        if (node.type === "directory") {
            out = out.concat(collectHtmlPathsFromJsDelivrTree(node.files || [], p));
        } else if (/\.html?$/i.test(node.name)) {
            out.push(p);
        }
    }
    return out;
}

async function loadGitHubRepoContents(owner, repo, path = "", forceRefresh = false) {
    activePreviewGitHubPath = path;
    activePreviewGitHubOwner = owner;
    activePreviewGitHubRepo = repo;
    const fileListEl = document.getElementById("pwp-file-list");
    const breadcrumbEl = document.getElementById("pwp-breadcrumb");
    const backBtn = document.getElementById("pwp-back-btn");
    if (backBtn) {
        const canGoBack = Boolean(path);
        backBtn.disabled = !canGoBack;
        backBtn.style.opacity = canGoBack ? "1" : "0.4";
        backBtn.style.cursor = canGoBack ? "pointer" : "not-allowed";
        backBtn.style.borderColor = canGoBack ? "rgba(56,189,248,0.45)" : "var(--glass-border)";
        backBtn.style.background = canGoBack ? "rgba(56,189,248,0.14)" : "rgba(255,255,255,0.06)";
        backBtn.style.color = canGoBack ? "#e0f2fe" : "#94a3b8";
    }
    if (!fileListEl) return;

    // Breadcrumb oluştur
    if (breadcrumbEl) {
        const parts = path ? path.split("/").filter(Boolean) : [];
        let html = `<button type="button" onclick="loadGitHubRepoContents('${escapeHtml(owner)}','${escapeHtml(repo)}','')" style="background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.3); color:#7dd3fc; border-radius:6px; padding:2px 7px; font-size:11.5px; cursor:pointer; font-family:inherit;">${escapeHtml(owner)}/${escapeHtml(repo)}</button>`;
        let acc = "";
        parts.forEach(part => {
            acc = acc ? (acc + "/" + part) : part;
            const currentAcc = acc;
            html += ` <span style="color:#64748b;">/</span> <button type="button" onclick="loadGitHubRepoContents('${escapeHtml(owner)}','${escapeHtml(repo)}','${escapeHtml(currentAcc)}')" style="background:transparent; border:none; color:#e2e8f0; cursor:pointer; font-size:11.5px; font-family:inherit; padding:2px 4px;">${escapeHtml(part)}</button>`;
        });
        breadcrumbEl.innerHTML = html;
    }

    fileListEl.innerHTML = `<div style="padding:20px; text-align:center; color:#38bdf8; font-size:12.5px;"><i class="fa-solid fa-spinner fa-spin"></i> Dosyalar yükleniyor...</div>`;

    try {
        let items = null;

        // 1. Önce limitsiz jsDelivr ağacından oku (0 GitHub API hakkı harcar!)
        const proj = getProjects().find(p => p.id === activePreviewProjectId);
        const parsedProj = proj ? parseGitHubRepoUrl(proj.repoUrl) : null;
        const unlimitedTree = await fetchUnlimitedGitHubTree(owner, repo, parsedProj && parsedProj.branch, forceRefresh);
        if (unlimitedTree) {
            activePreviewGitHubBranch = unlimitedTree.branch;
            items = listJsDelivrDirEntries(unlimitedTree.files, path);
        }

        // 2. jsDelivr'da bulunamadıysa önbellekli GitHub API yedek
        if (!items) {
            const dirCacheKey = `dir:${owner}/${repo}/${path}`;
            items = !forceRefresh ? pwpCacheGet(dirCacheKey) : null;
            if (!items) {
                const encodedPath = path ? path.split("/").map(encodeURIComponent).join("/") : "";
                const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}`;
                const res = await fetch(apiUrl, { headers: { "Accept": "application/vnd.github.v3+json" } });
                if (!res.ok) {
                    const msg = res.status === 404
                        ? "Depo veya klasör bulunamadı (deponun Public olduğundan emin olun)."
                        : res.status === 403
                            ? "GitHub API anlık istek sınırına ulaşıldı. Birkaç dakika sonra yenileyebilir veya 'GitHub'da Aç' butonunu kullanabilirsiniz."
                            : `GitHub API hatası (HTTP ${res.status}).`;
                    fileListEl.innerHTML = `<div style="padding:16px; color:#fda4af; font-size:12.5px; line-height:1.5;">⚠️ ${escapeHtml(msg)}</div>`;
                    return;
                }
                items = await res.json();
                if (Array.isArray(items)) pwpCacheSet(dirCacheKey, items);
            }
        }

        if (!Array.isArray(items)) {
            openGitHubRepoFile(owner, repo, path);
            return;
        }

        // Klasörler üstte, dosyalar altta alfabetik
        items.sort((a, b) => {
            if (a.type === b.type) return a.name.localeCompare(b.name);
            return a.type === "dir" ? -1 : 1;
        });

        let html = "";
        if (path) {
            const parentPath = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
            html += `<button type="button" onclick="loadGitHubRepoContents('${escapeHtml(owner)}','${escapeHtml(repo)}','${escapeHtml(parentPath)}')" style="width:100%; text-align:left; background:rgba(255,255,255,0.03); border:none; color:#94a3b8; padding:7px 9px; border-radius:8px; cursor:pointer; font-size:12px; display:flex; align-items:center; gap:7px; margin-bottom:4px;"><i class="fa-solid fa-turn-up"></i> .. (Üst Klasör)</button>`;
        }

        items.forEach(item => {
            const isDir = item.type === "dir";
            const icon = isDir
                ? `<i class="fa-solid fa-folder" style="color:#f59e0b;"></i>`
                : `<i class="fa-regular fa-file-code" style="color:#38bdf8;"></i>`;
            const safePath = item.path.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
            const safeOwner = owner.replace(/'/g, "\\'");
            const safeRepo = repo.replace(/'/g, "\\'");
            const clickHandler = isDir
                ? `loadGitHubRepoContents('${safeOwner}','${safeRepo}','${safePath}')`
                : `openGitHubRepoFile('${safeOwner}','${safeRepo}','${safePath}')`;
            const sizeText = (!isDir && typeof item.size === "number") ? `${(item.size / 1024).toFixed(1)} KB` : "";
            html += `
                <button type="button" onclick="${clickHandler}" style="width:100%; text-align:left; background:transparent; border:1px solid transparent; color:#e2e8f0; padding:7px 9px; border-radius:8px; cursor:pointer; font-size:12.5px; display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:2px;" onmouseover="this.style.background='rgba(56,189,248,0.12)'" onmouseout="this.style.background='transparent'">
                    <span style="display:flex; align-items:center; gap:7px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${icon} ${escapeHtml(item.name)}</span>
                    <span style="font-size:10.5px; color:#64748b; flex-shrink:0;">${sizeText}</span>
                </button>
            `;
        });
        fileListEl.innerHTML = html || `<div style="padding:14px; color:#94a3b8; font-size:12px;">Bu klasör boş.</div>`;

        // İlk açılışta README.md veya index.html varsa otomatik önizle
        const preferred = items.find(i => i.type === "file" && /^(index\.html|README\.md|app\.js|main\.js|script\.js)$/i.test(i.name))
            || items.find(i => i.type === "file");
        if (preferred) {
            openGitHubRepoFile(owner, repo, preferred.path);
        }
    } catch (err) {
        fileListEl.innerHTML = `<div style="padding:16px; color:#fda4af; font-size:12.5px;">⚠️ Depoya bağlanılamadı: ${escapeHtml(err.message || 'Ağ hatası')}</div>`;
    }
}

async function openGitHubRepoFile(owner, repo, path) {
    activePreviewOpenFilePath = path;
    const codeViewer = document.getElementById("pwp-code-viewer");
    const codeTitle = document.getElementById("pwp-code-filename");
    const codeSize = document.getElementById("pwp-code-filesize");
    const rawLink = document.getElementById("pwp-code-raw-link");
    const htmlBtn = document.getElementById("pwp-preview-this-html-btn");
    if (!codeViewer) return;

    if (htmlBtn) {
        htmlBtn.style.display = /\.html?$/i.test(path) ? "inline-flex" : "none";
    }
    if (codeTitle) codeTitle.innerText = path;
    if (codeSize) codeSize.innerText = "Yükleniyor...";
    codeViewer.textContent = "// Dosya içeriği yükleniyor...";

    const branch = activePreviewGitHubBranch || "main";
    if (rawLink) {
        rawLink.href = `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/blob/${encodeURIComponent(branch)}/${path.split("/").map(encodeURIComponent).join("/")}`;
        rawLink.style.display = "inline";
    }

    if (/\.(png|jpe?g|gif|webp|ico|pdf|zip|mp4|mp3|woff2?|ttf|exe)$/i.test(path)) {
        if (codeSize) codeSize.innerText = "Medya";
        codeViewer.textContent = `// Bu dosya ikili (görsel/medya/arşiv) formatındadır.\n// Sağ üstteki "GitHub'da Gör ↗" linkinden doğrudan açabilirsiniz.`;
        return;
    }

    const fileCacheKey = `file:${owner}/${repo}@${branch}/${path}`;
    const cachedText = pwpCacheGet(fileCacheKey);
    if (typeof cachedText === "string") {
        if (codeSize) codeSize.innerText = `${(cachedText.length / 1024).toFixed(1)} KB`;
        codeViewer.textContent = cachedText;
        return;
    }

    try {
        const encodedPath = path.split("/").map(encodeURIComponent).join("/");
        // Limitsiz CDN (0 GitHub API kotası): önce jsDelivr, sonra raw.githubusercontent.com
        let text = null;
        const cdnUrl = `https://cdn.jsdelivr.net/gh/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}@${encodeURIComponent(branch)}/${encodedPath}`;
        const cdnRes = await fetch(cdnUrl);
        if (cdnRes.ok) {
            text = await cdnRes.text();
        } else {
            const rawRes = await fetch(`https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${encodedPath}`);
            if (rawRes.ok) text = await rawRes.text();
        }

        if (typeof text === "string") {
            if (text.length > 400000) {
                if (codeSize) codeSize.innerText = `${(text.length / 1024).toFixed(0)} KB`;
                codeViewer.textContent = `// Dosya boyutu çok büyük (${(text.length / 1024).toFixed(0)} KB). Sağ üstteki "GitHub'da Gör ↗" linkinden inceleyebilirsiniz.`;
                return;
            }
            pwpCacheSet(fileCacheKey, text);
            if (codeSize) codeSize.innerText = `${(text.length / 1024).toFixed(1)} KB`;
            codeViewer.textContent = text;
        } else {
            if (codeSize) codeSize.innerText = "";
            codeViewer.textContent = "// Dosya içeriği alınamadı. Sağ üstteki 'GitHub'da Gör ↗' linkini kullanabilirsiniz.";
        }
    } catch (err) {
        if (codeSize) codeSize.innerText = "";
        codeViewer.textContent = `// Hata: ${err.message || 'Dosya yüklenemedi'}`;
    }
}

async function loadGitHubRepoCommits(owner, repo, projId) {
    const listEl = document.getElementById("pwp-commits-list");
    if (!listEl) return;

    const commitCacheKey = `commits:${owner}/${repo}`;
    const cachedCommits = pwpCacheGet(commitCacheKey);
    if (Array.isArray(cachedCommits)) {
        renderProjectCommitsAndTasks(cachedCommits, projId, null);
        return;
    }

    listEl.innerHTML = `<div style="padding:20px; text-align:center; color:#38bdf8; font-size:12.5px;"><i class="fa-solid fa-spinner fa-spin"></i> GitHub commit geçmişi yükleniyor...</div>`;

    try {
        const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?per_page=15`;
        const res = await fetch(apiUrl, { headers: { "Accept": "application/vnd.github.v3+json" } });
        if (!res.ok) {
            const msg = res.status === 403
                ? "GitHub commit listesi saatlik sınırda (dosya & canlı önizleme etkilenmez). Biraz sonra tekrar yenileyebilirsiniz."
                : `Commit geçmişi alınamadı (HTTP ${res.status}).`;
            renderProjectCommitsAndTasks([], projId, msg);
            return;
        }
        const commits = await res.json();
        const arr = Array.isArray(commits) ? commits : [];
        pwpCacheSet(commitCacheKey, arr);
        renderProjectCommitsAndTasks(arr, projId, null);
    } catch (err) {
        renderProjectCommitsAndTasks([], projId, `Commit geçmişi yüklenemedi: ${err.message || 'Ağ hatası'}`);
    }
}

function renderProjectCommitsAndTasks(commits, projId, errorMsg) {
    const listEl = document.getElementById("pwp-commits-list");
    if (!listEl) return;

    const projTasks = getTasks().filter(t => t.projectId === projId && (t.submissionNote || t.commitUrl || t.previewUrl));
    let html = "";

    if (errorMsg) {
        html += `<div style="padding:12px; border-radius:10px; background:rgba(244,63,94,0.1); border:1px solid rgba(244,63,94,0.3); color:#fda4af; font-size:12px;">⚠️ ${escapeHtml(errorMsg)}</div>`;
    }

    if (commits.length > 0) {
        html += `<div style="font-size:11.5px; font-weight:700; color:#38bdf8; text-transform:uppercase; letter-spacing:0.4px; margin-bottom:2px;">Son GitHub Commit İşlemleri (${commits.length})</div>`;
        commits.forEach(c => {
            const sha = (c.sha || "").slice(0, 7);
            const msg = (c.commit && c.commit.message) ? c.commit.message.split("\n")[0] : "Commit";
            const author = (c.commit && c.commit.author && c.commit.author.name) || (c.author && c.author.login) || "Geliştirici";
            const dateStr = (c.commit && c.commit.author && c.commit.author.date)
                ? new Date(c.commit.author.date).toLocaleString("tr-TR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
                : "";
            const url = sanitizeExternalUrl(c.html_url);
            html += `
                <div style="background:rgba(15,23,42,0.8); border:1px solid var(--glass-border); border-radius:12px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                    <div style="min-width:0; flex:1;">
                        <div style="font-size:13px; color:#f8fafc; font-weight:600; margin-bottom:3px;">${escapeHtml(msg)}</div>
                        <div style="font-size:11.5px; color:#94a3b8; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                            <span><i class="fa-solid fa-user-pen"></i> ${escapeHtml(author)}</span>
                            <span><i class="fa-regular fa-clock"></i> ${escapeHtml(dateStr)}</span>
                        </div>
                    </div>
                    ${url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" style="padding:5px 10px; border-radius:8px; background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.35); color:#7dd3fc; font-family:'Fira Code', monospace; font-size:11.5px; text-decoration:none; font-weight:700;">${escapeHtml(sha)} ↗</a>` : ''}
                </div>
            `;
        });
    }

    if (projTasks.length > 0) {
        html += `<div style="font-size:11.5px; font-weight:700; color:#f59e0b; text-transform:uppercase; letter-spacing:0.4px; margin-top:10px; margin-bottom:2px;">COD+ Görev Teslim Kayıtları (${projTasks.length})</div>`;
        projTasks.forEach(t => {
            html += `
                <div style="background:rgba(30,41,59,0.55); border:1px solid rgba(245,158,11,0.25); border-radius:12px; padding:10px 12px;">
                    <div style="font-size:12.5px; color:#f8fafc; font-weight:700;">${escapeHtml(t.title)} <span style="color:#94a3b8; font-weight:500;">· ${escapeHtml(t.assignee || '')}</span></div>
                    ${t.submissionNote ? `<div style="font-size:12px; color:#cbd5e1; margin-top:4px;">${escapeHtml(t.submissionNote)}</div>` : ''}
                    <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
                        ${t.commitUrl && sanitizeExternalUrl(t.commitUrl) ? `<a href="${escapeHtml(sanitizeExternalUrl(t.commitUrl))}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px; color:#7dd3fc; text-decoration:none;"><i class="fa-brands fa-github"></i> Commit/PR ↗</a>` : ''}
                        ${t.previewUrl && sanitizeExternalUrl(t.previewUrl) ? `<a href="${escapeHtml(sanitizeExternalUrl(t.previewUrl))}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px; color:#6ee7b7; text-decoration:none;"><i class="fa-solid fa-display"></i> Canlı Önizleme ↗</a>` : ''}
                    </div>
                </div>
            `;
        });
    }

    if (!html) {
        html = `<div style="padding:20px; text-align:center; color:#94a3b8; font-size:12.5px;">Henüz commit veya görev teslim kaydı bulunamadı.</div>`;
    }
    listEl.innerHTML = html;
}

let activePreviewGitHubBranch = "main";
let activePreviewGitHubOwner = "";
let activePreviewGitHubRepo = "";

function injectBaseHrefForGitHubHtml(htmlText, baseHref) {
    const safeHref = String(baseHref || "").replace(/"/g, "%22");
    const baseTag = `<base href="${safeHref}">`;
    if (/<head[^>]*>/i.test(htmlText)) {
        return htmlText.replace(/<head[^>]*>/i, match => `${match}\n    ${baseTag}`);
    }
    if (/<html[^>]*>/i.test(htmlText)) {
        return htmlText.replace(/<html[^>]*>/i, match => `${match}\n<head>${baseTag}</head>`);
    }
    return `<!DOCTYPE html><html><head><meta charset="utf-8">${baseTag}</head><body>${htmlText}</body></html>`;
}

function renderProjectLivePreview(liveUrl, repoUrl = "") {
    const iframe = document.getElementById("pwp-live-iframe");
    const emptyEl = document.getElementById("pwp-live-empty");
    const hintEl = document.getElementById("pwp-live-hint");
    const pickerEl = document.getElementById("pwp-gh-html-picker");
    const clean = sanitizeExternalUrl(liveUrl);
    if (!iframe || !emptyEl) return;

    const isGithubDomain = clean && /^https?:\/\/(www\.)?github\.com\//i.test(clean);

    // Eğer canlı URL boşsa veya yanlışlıkla github.com linki yapıştırıldıysa,
    // GitHub reposundan anlık HTML/CSS/JS canlı önizlemeyi otomatik çalıştır.
    if (!clean || isGithubDomain) {
        const parsed = parseGitHubRepoUrl(repoUrl || liveUrl);
        if (parsed) {
            previewGitHubRepoLiveInstant(liveUrl);
            return;
        }
        if (pickerEl) pickerEl.style.display = "none";
        iframe.removeAttribute("srcdoc");
        iframe.src = "about:blank";
        iframe.style.display = "none";
        emptyEl.style.display = "block";
        return;
    }

    if (pickerEl) pickerEl.style.display = "none";
    iframe.removeAttribute("srcdoc");
    // Harici (farklı origin) sitelerde kendi localStorage/çerezleri için allow-same-origin güvenli; aynı origin'de kapalı tut.
    let isCrossOrigin = false;
    try {
        isCrossOrigin = (typeof window !== "undefined" && window.location && new URL(clean).origin !== window.location.origin);
    } catch (e) {}
    iframe.setAttribute("sandbox", isCrossOrigin ? "allow-scripts allow-same-origin allow-forms allow-popups" : "allow-scripts allow-forms allow-popups");
    emptyEl.style.display = "none";
    iframe.style.display = "block";
    iframe.src = clean;
    if (hintEl) {
        hintEl.innerText = "Canlı URL doğrudan yükleniyor. Sayfa 404 veriyorsa 'GitHub'dan Canlı Çalıştır' butonunu kullanabilirsiniz.";
    }
}

async function previewGitHubRepoLiveInstant(hintUrl = "") {
    const proj = getProjects().find(p => p.id === activePreviewProjectId);
    const repoInput = document.getElementById("pwp-repo-input");
    const parsed = parseGitHubRepoUrl((proj && proj.repoUrl) || (repoInput && repoInput.value) || hintUrl);
    const iframe = document.getElementById("pwp-live-iframe");
    const emptyEl = document.getElementById("pwp-live-empty");
    const hintEl = document.getElementById("pwp-live-hint");
    const pickerEl = document.getElementById("pwp-gh-html-picker");

    if (!iframe || !emptyEl) return;
    if (!parsed) {
        emptyEl.style.display = "block";
        iframe.style.display = "none";
        emptyEl.innerHTML = `<i class="fa-brands fa-github" style="font-size:32px; color:#f59e0b; margin-bottom:10px; display:block;"></i> Önce yukarıya geçerli bir <strong>GitHub Repo URL</strong> ekleyin.`;
        return;
    }

    activePreviewGitHubOwner = parsed.owner;
    activePreviewGitHubRepo = parsed.repo;

    iframe.style.display = "none";
    emptyEl.style.display = "block";
    emptyEl.innerHTML = `<i class="fa-solid fa-spinner fa-spin" style="font-size:28px; color:#38bdf8; margin-bottom:10px; display:block;"></i> <strong>${escapeHtml(parsed.owner)}/${escapeHtml(parsed.repo)}</strong> deposundaki HTML/CSS/JS dosyaları taranıyor...`;

    try {
        let branch = parsed.branch || activePreviewGitHubBranch || "main";
        let htmlFiles = [];

        // 1. Önce limitsiz jsDelivr ağacını kullan (0 GitHub API hakkı!)
        const unlimitedTree = await fetchUnlimitedGitHubTree(parsed.owner, parsed.repo, parsed.branch, false);
        if (unlimitedTree) {
            branch = unlimitedTree.branch;
            activePreviewGitHubBranch = branch;
            htmlFiles = collectHtmlPathsFromJsDelivrTree(unlimitedTree.files);
        } else {
            const repoRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`, {
                headers: { "Accept": "application/vnd.github.v3+json" }
            });
            if (!repoRes.ok) {
                throw new Error(repoRes.status === 404 ? "Depo bulunamadı (Public olduğundan emin olun)." : `GitHub API hatası (${repoRes.status})`);
            }
            const repoMeta = await repoRes.json();
            branch = repoMeta.default_branch || "main";
            activePreviewGitHubBranch = branch;

            const treeRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`, {
                headers: { "Accept": "application/vnd.github.v3+json" }
            });
            if (!treeRes.ok) {
                throw new Error(`Dosya ağacı alınamadı (${treeRes.status})`);
            }
            const treeData = await treeRes.json();
            htmlFiles = (treeData.tree || [])
                .filter(node => node.type === "blob" && /\.html?$/i.test(node.path))
                .map(node => node.path);
        }

        if (htmlFiles.length === 0) {
            emptyEl.innerHTML = `<i class="fa-solid fa-code" style="font-size:30px; color:#f59e0b; margin-bottom:10px; display:block;"></i> Bu GitHub deposunda önizlenecek bir <code>.html</code> dosyası bulunamadı.<br/><span style="font-size:12px;">Kodları <strong>Dosya &amp; Kod Tarayıcısı</strong> sekmesinden inceleyebilir veya üstteki <strong>Canlı IDE'de Aç (StackBlitz)</strong> butonunu kullanabilirsiniz.</span>`;
            if (pickerEl) pickerEl.style.display = "none";
            return;
        }

        // Öncelik sırası: seçili klasör/dosya (hintUrl veya activePreviewGitHubPath) -> kök index.html -> herhangi bir index.html -> ilk .html
        const folderHint = (typeof hintUrl === "string" && hintUrl && !/^https?:\/\//i.test(hintUrl))
            ? hintUrl.replace(/^\/+|\/+$/g, "")
            : (parsed.subpath || activePreviewGitHubPath || "").replace(/^\/+|\/+$/g, "");

        let scopedFiles = htmlFiles;
        if (folderHint) {
            const lowerHint = folderHint.toLowerCase();
            const inFolder = htmlFiles.filter(p => p.toLowerCase() === lowerHint || p.toLowerCase().startsWith(lowerHint + "/"));
            if (inFolder.length > 0) scopedFiles = inFolder;
        }

        let preferred = scopedFiles.find(p => /(^|\/)index\.html?$/i.test(p))
            || scopedFiles[0];

        if (hintUrl && /^https?:\/\//i.test(hintUrl)) {
            const decodedHint = decodeURIComponent(hintUrl).toLowerCase();
            const matched = htmlFiles.find(p => decodedHint.includes(p.toLowerCase()));
            if (matched) preferred = matched;
        }

        if (pickerEl) {
            pickerEl.innerHTML = htmlFiles.map(f => `<option value="${escapeHtml(f)}" ${f === preferred ? 'selected' : ''}>📄 ${escapeHtml(f)}</option>`).join("");
            pickerEl.style.display = htmlFiles.length > 0 ? "inline-block" : "none";
        }
        if (hintEl) {
            hintEl.innerText = `⚡ ${parsed.owner}/${parsed.repo} (${branch}) → ${preferred} canlı önizleniyor.`;
        }
        await renderGitHubHtmlPathInIframe(preferred);
    } catch (err) {
        emptyEl.style.display = "block";
        iframe.style.display = "none";
        emptyEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="font-size:28px; color:#fda4af; margin-bottom:10px; display:block;"></i> Canlı önizleme hazırlanamadı: ${escapeHtml(err.message || 'Bağlantı hatası')}`;
    }
}

function renderSelectedGitHubHtmlFile() {
    const pickerEl = document.getElementById("pwp-gh-html-picker");
    if (!pickerEl || !pickerEl.value) return;
    renderGitHubHtmlPathInIframe(pickerEl.value);
}

function previewCurrentFolderLive() {
    switchProjectWorkspaceTab("live");
    previewGitHubRepoLiveInstant(activePreviewGitHubPath || "");
}

function previewActiveHtmlFileLive() {
    if (!activePreviewOpenFilePath || !/\.html?$/i.test(activePreviewOpenFilePath)) {
        previewCurrentFolderLive();
        return;
    }
    switchProjectWorkspaceTab("live");
    if (activePreviewGitHubOwner && activePreviewGitHubRepo) {
        const pickerEl = document.getElementById("pwp-gh-html-picker");
        if (pickerEl) pickerEl.value = activePreviewOpenFilePath;
        renderGitHubHtmlPathInIframe(activePreviewOpenFilePath);
    } else {
        previewGitHubRepoLiveInstant(activePreviewOpenFilePath);
    }
}

async function renderGitHubHtmlPathInIframe(filePath) {
    const iframe = document.getElementById("pwp-live-iframe");
    const emptyEl = document.getElementById("pwp-live-empty");
    if (!iframe || !emptyEl || !activePreviewGitHubOwner || !activePreviewGitHubRepo) return;

    iframe.style.display = "none";
    emptyEl.style.display = "block";
    emptyEl.innerHTML = `<i class="fa-solid fa-spinner fa-spin" style="font-size:26px; color:#38bdf8; margin-bottom:8px; display:block;"></i> <strong>${escapeHtml(filePath)}</strong> canlı derleniyor...`;

    try {
        const encodedPath = filePath.split("/").map(encodeURIComponent).join("/");
        const branch = activePreviewGitHubBranch || "main";
        const htmlCacheKey = `file:${activePreviewGitHubOwner}/${activePreviewGitHubRepo}@${branch}/${filePath}`;
        let rawHtml = pwpCacheGet(htmlCacheKey);
        if (typeof rawHtml !== "string") {
            const cdnUrl = `https://cdn.jsdelivr.net/gh/${encodeURIComponent(activePreviewGitHubOwner)}/${encodeURIComponent(activePreviewGitHubRepo)}@${encodeURIComponent(branch)}/${encodedPath}`;
            const cdnRes = await fetch(cdnUrl);
            if (cdnRes.ok) {
                rawHtml = await cdnRes.text();
            } else {
                const rawRes = await fetch(`https://raw.githubusercontent.com/${encodeURIComponent(activePreviewGitHubOwner)}/${encodeURIComponent(activePreviewGitHubRepo)}/${encodeURIComponent(branch)}/${encodedPath}`);
                if (!rawRes.ok) throw new Error(`HTML dosyası okunamadı (HTTP ${rawRes.status})`);
                rawHtml = await rawRes.text();
            }
            pwpCacheSet(htmlCacheKey, rawHtml);
        }
        if (!rawHtml) throw new Error("HTML içeriği boş veya okunamadı.");

        const dirParts = filePath.includes("/") ? filePath.slice(0, filePath.lastIndexOf("/")).split("/").map(encodeURIComponent).join("/") + "/" : "";
        const baseHref = `https://cdn.jsdelivr.net/gh/${encodeURIComponent(activePreviewGitHubOwner)}/${encodeURIComponent(activePreviewGitHubRepo)}@${encodeURIComponent(activePreviewGitHubBranch)}/${dirParts}`;
        const finalHtml = injectBaseHrefForGitHubHtml(rawHtml, baseHref);

        emptyEl.style.display = "none";
        iframe.style.display = "block";
        // Güvenlik: srcdoc içeriği COD+ localStorage/DOM'una erişemesin diye allow-same-origin kesinlikle kapalı.
        iframe.setAttribute("sandbox", "allow-scripts allow-forms allow-popups");
        iframe.removeAttribute("src");
        iframe.srcdoc = finalHtml;
        const hintEl = document.getElementById("pwp-live-hint");
        if (hintEl) {
            hintEl.innerText = `⚡ ${activePreviewGitHubOwner}/${activePreviewGitHubRepo} (${activePreviewGitHubBranch}) → ${filePath} izole sandbox'ta canlı önizleniyor.`;
        }
    } catch (err) {
        emptyEl.style.display = "block";
        iframe.style.display = "none";
        emptyEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="font-size:28px; color:#fda4af; margin-bottom:10px; display:block;"></i> ${escapeHtml(err.message || 'Önizleme yüklenemedi')}`;
    }
}

function setProjectPreviewViewport(mode) {
    const iframe = document.getElementById("pwp-live-iframe");
    const btnDesk = document.getElementById("pwp-vp-desktop");
    const btnMob = document.getElementById("pwp-vp-mobile");
    const isMobile = (mode === "mobile");

    if (iframe) {
        iframe.style.width = isMobile ? "390px" : "100%";
        iframe.style.maxWidth = "100%";
    }
    if (btnDesk) {
        btnDesk.style.borderColor = !isMobile ? "#38bdf8" : "var(--glass-border)";
        btnDesk.style.background = !isMobile ? "rgba(56,189,248,0.18)" : "rgba(255,255,255,0.04)";
        btnDesk.style.color = !isMobile ? "#e0f2fe" : "#cbd5e1";
    }
    if (btnMob) {
        btnMob.style.borderColor = isMobile ? "#38bdf8" : "var(--glass-border)";
        btnMob.style.background = isMobile ? "rgba(56,189,248,0.18)" : "rgba(255,255,255,0.04)";
        btnMob.style.color = isMobile ? "#e0f2fe" : "#cbd5e1";
    }
}

/* =========================================================================
   YALNIZCA MOBİL CİHAZLAR: DUOLINGO TARZI KOD BLOK KLAVYESİ MOTORU
   (Masaüstü/PC kullanıcılarında kesinlikle devreye girmez)
   ========================================================================= */
let mobileCodeBlockState = {
    active: false,
    lessonKey: "",
    joiner: "\n",
    pool: [],
    placed: [],
    totalBlocks: 0
};

function isCodPlusMobileDevice() {
    if (typeof window === "undefined" || typeof navigator === "undefined") return false;
    if (navigator.userAgentData && navigator.userAgentData.mobile === true) return true;
    const ua = navigator.userAgent || "";
    if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return true;
    try {
        if (window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches && window.innerWidth <= 1024) {
            return true;
        }
    } catch (e) {}
    return false;
}

function syncCodPlusDeviceMode() {
    if (typeof document === "undefined" || !document.body) return false;
    const isMob = isCodPlusMobileDevice();
    document.body.classList.toggle("codplus-mobile-device", isMob);
    const lessonEditor = document.getElementById("lesson-code-editor");
    if (lessonEditor) {
        lessonEditor.readOnly = isMob;
        lessonEditor.setAttribute("inputmode", isMob ? "none" : "text");
    }
    return isMob;
}

const MOBILE_MINI_PROJECT_SOLUTIONS = {
    "html:10": `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <title>Kişisel Tanıtım</title>
</head>
<body>
  <h1>Merhaba, Ben COD+ Geliştiricisiyim</h1>
  <p>Modern web teknolojilerini öğreniyorum.</p>
  <img src="profil.jpg" alt="Profil Fotoğrafı">
</body>
</html>`,
    "html:20": `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <title>Kurs Programı & Kayıt</title>
</head>
<body>
  <table>
    <tr><th>Ders</th><th>Gün</th></tr>
    <tr><td>HTML5 & CSS3</td><td>Pazartesi</td></tr>
  </table>
  <form>
    <label for="ad">Ad Soyad:</label>
    <input id="ad" type="text" required>
    <button type="submit">Kayıt Ol</button>
  </form>
</body>
</html>`,
    "html:30": `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <title>COD+ Web Sitesi</title>
</head>
<body>
  <header><nav><a href="#hakkimizda">Hakkımızda</a></nav></header>
  <main>
    <section id="hakkimizda"><h1>COD+ 2026</h1></section>
    <form><input type="email" required><button type="submit">Gönder</button></form>
  </main>
  <footer>© 2026 COD+</footer>
</body>
</html>`,
    "css:10": `<style>
  .hero-kart {
    padding: 28px;
    color: #ffffff;
    background: linear-gradient(135deg, #0ea5e9, #6366f1);
    border-radius: 18px;
    box-shadow: 0 14px 32px rgba(14, 165, 233, 0.35);
  }
  .hero-kart h1 {
    margin: 0;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
  }
</style>
<div class="hero-kart"><h1>COD+ 2026</h1><p>Geleceğin Web Arayüzünü Tasarla</p></div>`,
    "css:20": `<style>
  .navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 14px 20px;
    background: #0f172a;
    color: #ffffff;
  }
  .nav-links {
    display: flex;
    gap: 16px;
  }
</style>
<nav class="navbar"><strong>COD+</strong><div class="nav-links"><span>Dersler</span><span>Projeler</span></div></nav>`,
    "css:30": `<style>
  .pano {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
  }
  .kart {
    position: relative;
    background: #0f172a;
    color: #f8fafc;
    padding: 20px;
    border-radius: 14px;
  }
  .rozet {
    position: absolute;
    top: 10px;
    right: 10px;
    background: #38bdf8;
    color: #020617;
    padding: 3px 8px;
    border-radius: 8px;
  }
</style>
<div class="pano"><div class="kart"><span class="rozet">PRO</span><h3>Analitik</h3></div><div class="kart"><h3>Görevler</h3></div></div>`,
    "css:40": `<style>
  :root { --ana: #38bdf8; --kart: #0f172a; }
  .vitrin {
    display: flex;
    gap: 16px;
    background: var(--kart);
    color: #f8fafc;
    padding: 20px;
    border-radius: 16px;
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
  }
  .vurgu { color: var(--ana); }
  @media (max-width: 600px) { .vitrin { flex-direction: column; } }
</style>
<div class="vitrin"><h2 class="vurgu">COD+ Vitrin</h2><p>Modern Arayüz</p></div>`,
    "javascript:10": `function notDegerlendir(puan) {
  if (puan >= 85) {
    return puan + " -> AA (Burslu)";
  } else {
    return puan + " -> FF (Kaldı)";
  }
}
console.log(notDegerlendir(85));
console.log(notDegerlendir(40));`,
    "javascript:20": `const urunler = [
  { ad: "Klavye", fiyat: 600, stok: true },
  { ad: "Mouse", fiyat: 400, stok: true },
  { ad: "Kablo", fiyat: 150, stok: false }
];
const stoktakiler = urunler.filter(u => u.stok);
const fiyatlar = stoktakiler.map(u => u.fiyat);
const toplam = fiyatlar.reduce((t, f) => t + f, 0);
console.log("Stoktaki Ürün: " + stoktakiler.length);
console.log("Sepet Toplamı: " + toplam + " TL");`,
    "javascript:30": `const gorevler = ["HTML Bitir"];
const btn = document.getElementById("ekle-btn");
const liste = document.getElementById("gorev-listesi");
if (btn) {
  btn.addEventListener("click", () => {
    const li = document.createElement("li");
    li.textContent = "Yeni Görev";
    if (liste) liste.appendChild(li);
    gorevler.push("Yeni Görev");
    localStorage.setItem("gorevler", JSON.stringify(gorevler));
  });
}
console.log("Olay dinleyicisi bağlanır, liste öğesi DOM'a eklenir ve liste belleğe kaydedilir.");`,
    "javascript:40": `async function veriYukle() {
  try {
    const res = await fetch("https://api.example.com/veri");
    const veri = await res.json();
    const kart = document.createElement("div");
    kart.textContent = veri.baslik || "Hazır";
    localStorage.setItem("onbellek", JSON.stringify(veri));
  } catch (err) {
    console.log("API isteği başarıyla tamamlanır, DOM öğesi üretilir ve veri belleğe kaydedilir.");
  }
}
veriYukle();`,
    "javascript:50": `let gorevler = [];
try {
  gorevler = JSON.parse(localStorage.getItem("codplus_tasks") || "[]");
} catch (e) { gorevler = []; }
const ekleBtn = document.getElementById("ekle-btn");
if (ekleBtn) {
  ekleBtn.addEventListener("click", () => {
    gorevler.push("Test Görevi");
    const sonuc = gorevler.filter(g => g.includes("Test"));
    const li = document.createElement("li");
    li.textContent = sonuc[0];
    document.body.appendChild(li);
    localStorage.setItem("codplus_tasks", JSON.stringify(gorevler));
  });
}
console.log("Görev eklendi, filtrelendi ve kalıcı belleğe kaydedildi.");`,
    "python:10": `yas = 16
ucret = 100
if yas < 18:
    ucret = 50
print(f"Ödenecek Tutar: {ucret} TL")`,
    "python:20": `notlar = [80, 90, 91]
toplam = 0
for n in notlar:
    toplam += n
ortalama = toplam / len(notlar)
print(f"Ortalama: {ortalama}")`,
    "python:30": `def fatura_hesapla(fiyatlar):
    toplam = 0
    for f in fiyatlar:
        toplam += f
    return toplam
sonuc = fatura_hesapla([70, 120])
print(f"Toplam Tutar: {sonuc} TL")`,
    "python:40": `class BankaHesabi:
    def __init__(self, sahip, bakiye):
        self.sahip = sahip
        self.bakiye = bakiye
    def para_yatir(self, tutar):
        self.bakiye += tutar
        print(f"{self.sahip} hesabına {tutar} TL yatırıldı. Güncel Bakiye: {self.bakiye} TL")
hesap = BankaHesabi("Ahmet", 1000)
hesap.para_yatir(200)`,
    "csharp:10": `const int gunlukLimit = 1000;
int bakiye = 1500;
int cekim1 = 400;
if (cekim1 <= gunlukLimit && cekim1 <= bakiye) {
    bakiye -= cekim1;
    Console.WriteLine($"Çekim Onaylandı | Kalan: {bakiye} TL");
}
int cekim2 = 1200;
if (cekim2 <= gunlukLimit && cekim2 <= bakiye) {
    bakiye -= cekim2;
} else {
    Console.WriteLine("Yetersiz Bakiye");
}`,
    "csharp:20": `int HesaplaNet(int maas, int prim) { return maas + prim; }
int[] maaslar = { 20000, 35000 };
int toplam = 0;
int yuksek = 0;
foreach (int m in maaslar) {
    toplam += HesaplaNet(m, 0);
    if (m >= 30000) yuksek++;
}
Console.WriteLine($"Toplam Bordro: {toplam} TL");
Console.WriteLine($"Yüksek Gelirli: {yuksek}");`,
    "csharp:30": `class Urun { public string Ad { get; set; } public int Stok { get; set; } }
var envanter = new List<Urun> {
    new Urun { Ad = "Kalem", Stok = 40 },
    new Urun { Ad = "Defter", Stok = 25 }
};
int toplam = 0;
foreach (var u in envanter) {
    Console.WriteLine($"{u.Ad}: {u.Stok}");
    toplam += u.Stok;
}
Console.WriteLine($"Toplam Stok: {toplam}");`,
    "csharp:40": `record Siparis(int Id, int Tutar, bool Onayli);
async Task AnalizEt() {
    try {
        var liste = new List<Siparis> { new(1, 300, true), new(2, 450, true), new(3, 200, false) };
        var onaylilar = liste.Where(s => s.Onayli).ToList();
        Console.WriteLine($"Onaylı Adet: {onaylilar.Count}");
        Console.WriteLine($"Onaylı Toplam: {onaylilar.Sum(s => s.Tutar)} TL");
    } catch (Exception ex) { Console.WriteLine(ex.Message); }
}
await AnalizEt();`,
    "csharp:50": `enum Durum { Onayli, Beklemede }
record Siparis(int Id, int Tutar, Durum Durum);
var liste = new List<Siparis> { new(1, 300, Durum.Onayli), new(2, 450, Durum.Onayli) };
string json = JsonSerializer.Serialize(liste);
File.WriteAllText("siparisler.json", json);
Console.WriteLine("Kayıt Başarılı");
int ciro = liste.Where(s => s.Durum == Durum.Onayli).Sum(s => s.Tutar);
Console.WriteLine($"Onaylı Ciro: {ciro} TL");`,
    "sql:10": `SELECT ad, bolum, puan
FROM ogrenciler
WHERE puan >= 90
ORDER BY puan DESC;`,
    "sql:20": `SELECT kategori, COUNT(*) AS cesit, SUM(fiyat * stok) AS potansiyel_ciro
FROM urunler
GROUP BY kategori
HAVING SUM(fiyat * stok) > 50000
ORDER BY potansiyel_ciro DESC;`,
    "sql:30": `CREATE TABLE kitaplar (id INT PRIMARY KEY, baslik TEXT, stok INT);
INSERT INTO kitaplar VALUES (1, 'Temiz Kod', 8), (2, 'Veri Yapıları', 6);
UPDATE kitaplar SET stok = 10 WHERE id = 1;
SELECT id, baslik, stok FROM kitaplar;`,
    "sql:40": `SELECT m.ad, m.segment, SUM(s.tutar) AS toplam_harcama
FROM musteriler m
JOIN siparisler s ON m.id = s.musteri_id
WHERE s.durum = 'Tamamlandı'
GROUP BY m.ad, m.segment
ORDER BY toplam_harcama DESC;`,
    "sql:50": `CREATE TABLE fiyat_log (id INT PRIMARY KEY, ad TEXT, yeni_fiyat INT);
BEGIN;
INSERT INTO fiyat_log VALUES (1, 'Laptop', 21250), (2, 'Masa', 3600);
COMMIT;
WITH ozet AS (
  SELECT ad, kategori, yeni_fiyat, ROW_NUMBER() OVER (ORDER BY yeni_fiyat DESC) AS sira
  FROM urun_ozet
)
SELECT ad, kategori, yeni_fiyat, sira FROM ozet;`,
    "cpp:10": `constexpr int ESIK = 75;
int sicaklik = 82;
cin >> sicaklik;
cout << "Sıcaklık: " << sicaklik << " C" << endl;
if (sicaklik > ESIK) {
    cout << "Fan Modu: Yüksek Devir" << endl;
} else {
    cout << "Fan Modu: Normal" << endl;
}`,
    "cpp:20": `int* blok = new int(1024);
vector<int> bloklar;
bloklar.push_back(*blok);
bloklar.push_back(512);
cout << "Tahsis: " << *blok << " Byte" << endl;
cout << "Aktif Blok: " << bloklar.size() << endl;
delete blok;`,
    "cpp:30": `class Cihaz { public: virtual string durum() = 0; };
class Termostat : public Cihaz {
public:
    string durum() override { return "Termostat: Aktif"; }
};
Termostat t;
vector<int> olcumler = {22, 26};
cout << t.durum() << endl;
cout << "Ortalama: " << (olcumler[0] + olcumler[1]) / 2 << endl;`,
    "cpp:40": `vector<int> oncelikler = {40, 95, 85};
sort(oncelikler.begin(), oncelikler.end());
try {
    int yuksek = count_if(oncelikler.begin(), oncelikler.end(), [](int x){ return x >= 80; });
    cout << "Yüksek Öncelik: " << yuksek << endl;
    cout << "En Büyük: " << oncelikler.back() << endl;
} catch (const exception& e) { cout << e.what() << endl; }`,
    "cpp:50": `enum class Durum { Onayli, Iptal };
struct Siparis { int tutar; Durum durum; };
vector<Siparis> liste = {{300, Durum::Onayli}, {450, Durum::Onayli}};
try {
    fstream dosya("siparis.txt", ios::out);
    string satir = "750";
    getline(cin, satir);
    int ciro = stoi("750");
    cout << "Kayıt Tamam" << endl;
    cout << "Onaylı Ciro: " << ciro << " TL" << endl;
} catch (const exception& e) { cout << e.what() << endl; }`
};

function splitSingleLineIntoMobileBlocks(line, langKey) {
    const trimmed = line.trim();
    // 1. HTML etiket bloğu: <tag attr="...">içerik</tag>
    if (langKey === "html" && /<[^>]+>/.test(trimmed)) {
        const parts = trimmed.match(/<[^>]+>|[^<]+/g);
        if (parts && parts.length >= 2) {
            return { blocks: parts.map(p => p.trim()).filter(Boolean), joiner: "" };
        }
    }
    // 2. SQL tek satır cümlesi: anahtar kelimelerden temiz bloklara böl
    if (langKey === "sql") {
        const parts = trimmed.split(/(?=\b(?:FROM|WHERE|ORDER BY|GROUP BY|HAVING|JOIN|INNER JOIN|LEFT JOIN|SET|VALUES|LIMIT)\b)/i).map(p => p.trim()).filter(Boolean);
        if (parts.length >= 2) {
            return { blocks: parts, joiner: " " };
        }
    }
    // 3. Fonksiyon çağrısı (tırnak içi metni ASLA parçalamaz): Console.WriteLine("Merhaba C#"); / console.log('Selam'); / print("Hi")
    const callMatch = trimmed.match(/^([A-Za-z_$][\w$.:]*)\s*(\()(.+)(\);?)$/);
    if (callMatch) {
        return { blocks: [callMatch[1], callMatch[2], callMatch[3], callMatch[4]], joiner: "" };
    }
    // 4. Atama ifadesi: const x = ...; / int a = 10;
    const assignMatch = trimmed.match(/^([^=]+?)\s*(=)\s*(.+?)(;?)$/);
    if (assignMatch) {
        const parts = [assignMatch[1].trim(), assignMatch[2], assignMatch[3].trim()];
        if (assignMatch[4]) parts[parts.length - 1] += assignMatch[4];
        return { blocks: parts.filter(Boolean), joiner: " " };
    }
    // 5. Genel tek satır: tırnak içindeki metinleri bütün tutarak 3-5 bloğa böl
    const tokens = [];
    const tokenRe = /\$?"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`|[^\s]+/g;
    let m;
    while ((m = tokenRe.exec(trimmed)) !== null) {
        tokens.push(m[0]);
    }
    if (tokens.length >= 3) {
        const maxChunks = Math.min(5, tokens.length);
        const step = Math.ceil(tokens.length / maxChunks);
        const chunks = [];
        for (let i = 0; i < tokens.length; i += step) {
            chunks.push(tokens.slice(i, i + step).join(" "));
        }
        if (chunks.length >= 2) return { blocks: chunks, joiner: " " };
    }
    return { blocks: [trimmed], joiner: "\n" };
}

function splitCodeIntoMobileBlocks(sourceCode, langKey) {
    const rawLines = String(sourceCode || "").replace(/\r\n/g, "\n").split("\n");
    const nonEmpty = rawLines.filter(l => l.trim().length > 0);
    // Sadece yorum satırlarını ele (eğer çalışan kod satırı varsa)
    const codeLines = nonEmpty.filter(l => {
        const t = l.trim();
        return !(/^\/\/|^#(?!include|define)|^<!--.*-->$|^--/.test(t));
    });
    const lines = codeLines.length > 0 ? codeLines : nonEmpty;
    if (lines.length === 0) return { blocks: [], joiner: "\n" };

    if (lines.length === 1) {
        return splitSingleLineIntoMobileBlocks(lines[0], langKey);
    }

    // Çok satırlı kodlarda 10 blok üstüne çıkarsa komşu satırları dengeli grupla (mobilde rahat dizim için)
    if (lines.length <= 10) {
        return { blocks: lines, joiner: "\n" };
    }
    const targetCount = 9;
    const perGroup = Math.ceil(lines.length / targetCount);
    const grouped = [];
    for (let i = 0; i < lines.length; i += perGroup) {
        grouped.push(lines.slice(i, i + perGroup).join("\n"));
    }
    return { blocks: grouped, joiner: "\n" };
}

function shuffleMobileCodePool(blocks) {
    const items = blocks.map((text, idx) => ({ id: idx, text }));
    if (items.length <= 1) return items;
    for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = items[i];
        items[i] = items[j];
        items[j] = tmp;
    }
    // Tesadüfen çözülmüş sırayla aynı kaldıysa ilk iki elemanı yer değiştir
    if (items.every((it, idx) => it.id === idx)) {
        const tmp = items[0];
        items[0] = items[1];
        items[1] = tmp;
    }
    return items;
}

function initMobileCodeBlocksForLesson(lesson, langKey) {
    const isMob = syncCodPlusDeviceMode();
    if (!isMob || !lesson) {
        mobileCodeBlockState.active = false;
        return;
    }

    const key = `${langKey}:${lesson.id}`;
    const isMini = !!(lesson.isMiniProject || (lesson.title && /MİNİ PROJE|BİTİRME PROJESİ/i.test(lesson.title)));
    let targetCode = "";

    if (isMini && MOBILE_MINI_PROJECT_SOLUTIONS[key]) {
        targetCode = MOBILE_MINI_PROJECT_SOLUTIONS[key];
    } else if (lesson.theoryCode && lesson.theoryCode.trim()) {
        targetCode = lesson.theoryCode.trim();
    } else if (MOBILE_MINI_PROJECT_SOLUTIONS[key]) {
        targetCode = MOBILE_MINI_PROJECT_SOLUTIONS[key];
    } else {
        targetCode = (lesson.initialCode || "").trim();
    }

    const parsed = splitCodeIntoMobileBlocks(targetCode, langKey);
    mobileCodeBlockState = {
        active: true,
        lessonKey: key,
        joiner: parsed.joiner,
        pool: shuffleMobileCodePool(parsed.blocks),
        placed: [],
        totalBlocks: parsed.blocks.length
    };

    syncMobileBlocksToEditor();
    renderMobileCodeBlocksTray();
}

function syncMobileBlocksToEditor() {
    if (!mobileCodeBlockState.active) return;
    const editor = document.getElementById("lesson-code-editor");
    if (!editor) return;
    if (mobileCodeBlockState.placed.length === 0) {
        editor.value = "";
        editor.placeholder = "Aşağıdaki kod bloklarına sırayla dokunarak kodu oluşturun, ardından Çalıştır'a basın...";
        return;
    }
    const texts = mobileCodeBlockState.placed.map(poolIdx => mobileCodeBlockState.pool[poolIdx].text);
    editor.value = texts.join(mobileCodeBlockState.joiner);
}

function renderMobileCodeBlocksTray() {
    const placedRow = document.getElementById("mcb-placed-row");
    const poolGrid = document.getElementById("mcb-pool-grid");
    const badge = document.getElementById("mcb-progress-badge");
    if (!placedRow || !poolGrid) return;

    const placedCount = mobileCodeBlockState.placed.length;
    const total = mobileCodeBlockState.totalBlocks;
    if (badge) {
        badge.innerText = `${placedCount}/${total}`;
        badge.style.background = (placedCount === total && total > 0) ? "rgba(16,185,129,0.25)" : "rgba(56,189,248,0.16)";
        badge.style.borderColor = (placedCount === total && total > 0) ? "rgba(16,185,129,0.6)" : "rgba(56,189,248,0.35)";
    }

    if (placedCount === 0) {
        placedRow.innerHTML = `<span class="mcb-placed-empty">Alttaki kod bloklarına doğru sırayla dokunun...</span>`;
    } else {
        placedRow.innerHTML = mobileCodeBlockState.placed.map((poolIdx, stepIdx) => {
            const txt = mobileCodeBlockState.pool[poolIdx].text.trim();
            return `<button type="button" class="mcb-chip-placed" onclick="removeMobileCodeBlockAt(${stepIdx})" title="Kaldırmak için dokun"><span class="mcb-step-num">${stepIdx + 1}</span><span>${escapeHtml(txt)}</span></button>`;
        }).join("");
    }

    const usedSet = new Set(mobileCodeBlockState.placed);
    poolGrid.innerHTML = mobileCodeBlockState.pool.map((item, poolIdx) => {
        const isUsed = usedSet.has(poolIdx);
        return `<button type="button" class="mcb-key-btn${isUsed ? ' used' : ''}" onclick="pickMobileCodeBlock(${poolIdx})">${escapeHtml(item.text.trim())}</button>`;
    }).join("");
}

function pickMobileCodeBlock(poolIdx) {
    if (!mobileCodeBlockState.active) return;
    if (mobileCodeBlockState.placed.includes(poolIdx)) return;
    mobileCodeBlockState.placed.push(poolIdx);
    syncMobileBlocksToEditor();
    renderMobileCodeBlocksTray();
}

function removeMobileCodeBlockAt(stepIdx) {
    if (!mobileCodeBlockState.active) return;
    mobileCodeBlockState.placed.splice(stepIdx, 1);
    syncMobileBlocksToEditor();
    renderMobileCodeBlocksTray();
}

function undoMobileCodeBlock() {
    if (!mobileCodeBlockState.active || mobileCodeBlockState.placed.length === 0) return;
    mobileCodeBlockState.placed.pop();
    syncMobileBlocksToEditor();
    renderMobileCodeBlocksTray();
}

function resetMobileCodeBlocks() {
    if (!mobileCodeBlockState.active) return;
    mobileCodeBlockState.placed = [];
    syncMobileBlocksToEditor();
    renderMobileCodeBlocksTray();
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", syncCodPlusDeviceMode);
    } else {
        syncCodPlusDeviceMode();
    }
    window.addEventListener("resize", syncCodPlusDeviceMode);
    window.addEventListener("orientationchange", syncCodPlusDeviceMode);
}
