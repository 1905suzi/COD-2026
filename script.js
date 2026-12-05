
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

// Coddy Gamification State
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
    } else {
        if (previewAlertBar) previewAlertBar.style.display = "none";
        if (mapToggleBtn) mapToggleBtn.style.display = "none";
        if (projToggleBtn) projToggleBtn.style.display = "none";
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
    
    // Coddy konuşma balonuna mentör karşılama mesajı koy
    const speech = document.getElementById("coddy-speech");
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
    const speech = document.getElementById("coddy-speech");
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
    const speech = document.getElementById("coddy-speech");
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
            1: { title: 'HTML5 Temelleri', desc: 'Web sayfalarının iskeletini ve temel etiketleri keşfet.', badgeClass: 'banner-html' },
            2: { title: 'CSS3 ile Şekillendirme', desc: 'Renkler, yerleşimler ve modern stil kuralları.', badgeClass: 'banner-css' },
            3: { title: 'JavaScript Etkileşimi', desc: 'Dinamik mantık, fonksiyonlar ve DOM yönetimi.', badgeClass: 'banner-js' }
        },
        css: {
            1: { title: 'CSS3 Temelleri & Seçiciler', desc: 'Renkler, yazı tipleri, kenarlıklar ve temel stiller.', badgeClass: 'banner-css' },
            2: { title: 'Box Model & Flexbox Düzeni', desc: 'Margin, padding, kutu modeli ve flexbox yerleşimi.', badgeClass: 'banner-css' },
            3: { title: 'CSS Grid & Modern Animasyonlar', desc: 'İki boyutlu ızgara, hover efektleri ve geçişler.', badgeClass: 'banner-css' }
        },
        javascript: {
            1: { title: 'JavaScript Temelleri & Sözdizimi', desc: 'Değişkenler, veri tipleri, mantıksal operatörler ve koşullar.', badgeClass: 'banner-js' },
            2: { title: 'Fonksiyonlar, Diziler & Döngüler', desc: 'Modüler metotlar, dizi fonksiyonları ve nesneler.', badgeClass: 'banner-js' },
            3: { title: 'DOM Yönetimi & Modern Olaylar', desc: 'Dinamik arayüz etkileşimi, event listener ve mini projeler.', badgeClass: 'banner-js' }
        },
        sql: {
            1: { title: 'SQL Temelleri & SELECT', desc: 'Veritabanı yapısı, WHERE filtreleri ve sıralama.', badgeClass: 'banner-sql' },
            2: { title: 'DDL & DML Veri Yönetimi', desc: 'CREATE TABLE, INSERT, UPDATE, DELETE işlemleri.', badgeClass: 'banner-sql' },
            3: { title: 'JOIN & İleri Düzey SQL', desc: 'Tablo birleştirmeleri, GROUP BY ve Transaction yönetimi.', badgeClass: 'banner-sql' }
        },
        python: {
            1: { title: 'Python 3 Temelleri', desc: 'Değişkenler, veri tipleri, girdi/çıktı ve koşullar.', badgeClass: 'banner-python' },
            2: { title: 'Veri Yapıları & Fonksiyonlar', desc: 'Listeler, sözlükler, döngüler ve modüler fonksiyonlar.', badgeClass: 'banner-python' },
            3: { title: 'OOP & İleri Seviye Python', desc: 'Sınıflar, kalıtım, dosya yönetimi ve hata yakalama.', badgeClass: 'banner-python' }
        },
        csharp: {
            1: { title: '.NET 9 & C# Temelleri', desc: 'Tip güvenli programlama, değişkenler ve koşullu akışlar.', badgeClass: 'banner-csharp' },
            2: { title: 'Döngüler, Diziler & Metotlar', desc: 'Algoritmalar, for/foreach döngüleri ve parametrik metotlar.', badgeClass: 'banner-csharp' },
            3: { title: 'OOP, LINQ & Sınıflar', desc: 'Nesne yönelimli mimari, encapsulation ve LINQ sorguları.', badgeClass: 'banner-csharp' }
        },
        cpp: {
            1: { title: 'C++20 Temelleri & Tipler', desc: 'Modern C++ sözdizimi, cin/cout, operatörler ve koşullar.', badgeClass: 'banner-cpp' },
            2: { title: 'Pointerlar & Bellek Yönetimi', desc: 'İşaretçiler, referanslar, new/delete ve fonksiyon prototipleri.', badgeClass: 'banner-cpp' },
            3: { title: 'OOP, Templates & STL', desc: 'Sınıflar, kurucular, şablonlar ve vector kütüphanesi.', badgeClass: 'banner-cpp' }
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
        updateCoddyStats();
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
            let defaultExp = "Konsol çıktısı gözlemlenmeli ve ders tamamlanmalıdır.";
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

        // Kapanmamış '<' karakteri veya özellik içindeki tırnakları atlayarak '>' ara
        let j = lt + 1;
        let quote = null;
        let gt = -1;
        while (j < len) {
            const ch = cleaned[j];
            if (quote) {
                if (ch === quote) quote = null;
            } else {
                if (ch === '"' || ch === "'") quote = ch;
                else if (ch === '>') { gt = j; break; }
            }
            j++;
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
        const isSelfClosing = inner.endsWith('/') || HTML_VOID_TAGS.has(tagName);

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
            const frameDoc = outputFrame.contentDocument || outputFrame.contentWindow.document;
            renderHtmlOutputPlaceholder(frameDoc);
        }
        if (outputConsole) outputConsole.style.display = "none";
        if (outputBadge) {
            outputBadge.innerText = "HTML/CSS Önizleme";
            outputBadge.style.color = "#38bdf8";
            outputBadge.style.background = "rgba(56,189,248,0.15)";
        }
        if (outputTitle) outputTitle.innerText = "Web Çıktısı";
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
                frameDoc.write(`
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="utf-8">
                        <style>
                            body { font-family: system-ui, -apple-system, sans-serif; padding: 12px; color: #1e293b; background: #ffffff; }
                        </style>
                    </head>
                    <body>
                        ${renderableHtml}
                    </body>
                    </html>
                `);
                frameDoc.close();
                window.lastRunCodeState = { lang: langKey, hasError: false, error: null, output: renderableHtml };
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
    let toast = document.getElementById('coddy-ide-clipboard-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'coddy-ide-clipboard-toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
    }

    let message = 'IDE ekranında kopyala-yapıştır devre dışıdır. Kodu kendin yazarak pratiğini geliştir!';
    if (reason === 'paste' || reason === 'drop') {
        message = 'IDE ekranında yapıştırma ve sürükle-bırak devre dışıdır. Kodu kendin yazarak pratiğini geliştir!';
    } else if (reason === 'copy' || reason === 'cut') {
        message = 'IDE ekranında kopyalama ve kesme devre dışıdır. Kodu kendin yazarak pratiğini geliştir!';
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
    attachIdeEditorClipboardGuard(document.getElementById('lesson-code-editor'));
    attachIdeEditorClipboardGuard(document.getElementById('code-editor'));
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
            frameDoc.write(`
                <script>
                    window.onerror = function(msg, url, line) {
                        window.parent.postMessage({type: 'js_error', message: msg, line: line}, '*');
                        return false;
                    };
                <\/script>
                <style>
                    body { font-family: system-ui, -apple-system, sans-serif; padding: 12px; color: #1e293b; }
                </style>
                ${renderableHtml}
            `);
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
    outputConsole.innerHTML = `
        <div class="term-line term-prompt" style="color:#64748b; margin-bottom:8px;">[Node.js v20.11 / V8 Console Active]</div>
    `;
    const logs = [];
    const origLog = console.log;
    const origWarn = console.warn;
    const origErr = console.error;

    // DOM & Web API Mock Ortamı (Derslerdeki document.getElementById, querySelector, addEventListener, localStorage vb. için)
    const mockStorage = {};
    const fakeLocalStorage = {
        setItem: (k, v) => { mockStorage[k] = String(v); logs.push({ type: 'out', text: `[LocalStorage] '${k}' = '${v}' kaydedildi.` }); },
        getItem: (k) => mockStorage[k] || null,
        removeItem: (k) => { delete mockStorage[k]; },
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
            children: [],
            style: {},
            appendChild: (child) => {
                el.children.push(child);
                logs.push({ type: 'out', text: `[DOM] <${(child && child.tagName) || 'EL'}> eklendi.` });
                return child;
            },
            removeChild: (child) => child,
            setAttribute: (k, v) => { el[k] = v; },
            classList: {
                add: (c) => { classSet.add(c); el.className = Array.from(classSet).join(' '); logs.push({ type: 'out', text: `[DOM] #${el.id || el.tagName} classList.add('${c}') uygulandı.` }); },
                remove: (c) => { classSet.delete(c); el.className = Array.from(classSet).join(' '); logs.push({ type: 'out', text: `[DOM] #${el.id || el.tagName} classList.remove('${c}') uygulandı.` }); },
                toggle: (c) => { if (classSet.has(c)) classSet.delete(c); else classSet.add(c); el.className = Array.from(classSet).join(' '); },
                contains: (c) => classSet.has(c)
            },
            addEventListener: (evt, handler) => {
                logs.push({ type: 'out', text: `[Event] #${el.id || el.tagName} '${evt}' dinleyicisi eklendi.` });
                if (evt === 'click' || evt === 'submit') {
                    try { handler({ preventDefault: () => {} }); } catch (e) {}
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
        querySelectorAll: (sel) => [createMockElement('div', 'elem1', ''), createMockElement('div', 'elem2', '')],
        createElement: (tag) => createMockElement(tag, '', '')
    };

    const customConsole = {
        log: (...args) => logs.push({ type: 'out', text: args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ') }),
        warn: (...args) => logs.push({ type: 'warn', text: args.join(' ') }),
        error: (...args) => logs.push({ type: 'err', text: args.join(' ') })
    };

    try {
        console.log = customConsole.log;
        console.warn = customConsole.warn;
        console.error = customConsole.error;

        const sandboxFunc = new Function('document', 'window', 'localStorage', 'console', code);
        sandboxFunc(fakeDocument, { document: fakeDocument, localStorage: fakeLocalStorage }, fakeLocalStorage, customConsole);

        if (logs.length === 0) {
            outputConsole.innerHTML += `<div class="term-line" style="color:#94a3b8; font-style:italic;">(Kod hatasız çalıştı, herhangi bir console.log çıktısı üretilmedi.)</div>`;
            window.lastRunCodeState = { lang: "javascript", hasError: false, error: null, output: "" };
        } else {
            window.lastRunCodeState = { lang: "javascript", hasError: false, error: null, output: logs.map(l => l.text).join("\n") };
        logs.forEach(log => {
                const color = log.type === 'err' ? '#f43f5e' : (log.type === 'warn' ? '#fbbf24' : '#e2e8f0');
                outputConsole.innerHTML += `<div class="term-line" style="color:${color}; white-space:pre-wrap; margin-bottom:4px;">${escapeHtml(log.text)}</div>`;
            });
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

        for (let idx = 0; idx < rawLine.length; idx++) {
            const ch = rawLine[idx];
            const next3 = rawLine.slice(idx, idx + 3);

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
            else if ((ch === '=' || ch === '!') && rawLine.slice(idx, idx + 3) === (ch === '=' ? '===' : '!==')) {
                hasTripleEqOutside = true;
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
            hasTripleEqOutside
        };
    }

    const lines = code.split('\n');
    const parseState = { tripleQuote: null, singleQuote: null };
    let parenDepth = 0;
    let bracketDepth = 0;
    let braceDepth = 0;
    let firstUnclosedBracketLine = -1;
    const cleanCodeLines = [];

    // 1. KATI SÖZDİZİMİ (SYNTAX & NAME) DENETİMİ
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

        // Blok sonu / tek satır blok iki nokta (:) kontrolü
        if (prevContainerDepth === 0 && /^(if|elif|else|for|while|def|class|try|except|finally|with)\b/.test(trimmed)) {
            if (!info.hasColonOutside) {
                reportPyError(`SyntaxError: expected ':' at end of statement (Satır ${idx + 1})`);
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
            /^[a-zA-Z_][\w.\[\]'"]*\s*\(/.test(trimmed)
        );

        if (!isKnown) {
            reportPyError(`SyntaxError: Geçersiz Python sözdizimi: '${trimmed}' (Satır ${idx + 1})`);
            return;
        }
    }

    if (parseState.tripleQuote) {
        reportPyError(`SyntaxError: Kapatılmamış üçlü tırnak (${parseState.tripleQuote})`);
        return;
    }
    if (parenDepth !== 0 || bracketDepth !== 0 || braceDepth !== 0) {
        reportPyError(`SyntaxError: Kapatılmamış parantez '(' / '[' / '{' (Satır ${firstUnclosedBracketLine > 0 ? firstUnclosedBracketLine : lines.length})`);
        return;
    }

    // 2. PYTHON YÜRÜTÜCÜ MOTORU
    const outLines = [];
    const vars = {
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
        'None': null
    };

    function splitArgsTopLevel(str) {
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
            if (c === ',' && depth === 0) {
                parts.push(cur.trim());
                cur = '';
            } else {
                cur += c;
            }
        }
        if (cur.trim()) parts.push(cur.trim());
        return parts;
    }

    function evalExpr(expr, scope) {
        expr = (expr || '').trim();
        const sc = scope || vars;
        if (!expr) return '';
        if (expr === 'True') return true;
        if (expr === 'False') return false;
        if (expr === 'None') return null;
        if (sc[expr] !== undefined) return sc[expr];
        if ((expr.startsWith('f"') && expr.endsWith('"')) || (expr.startsWith("f'") && expr.endsWith("'"))) {
            return formatFString(expr, sc);
        }
        if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
            return expr.slice(1, -1);
        }
        if (!isNaN(Number(expr))) return Number(expr);

        // Liste / Demet / Küme / Sözlük sabitleri
        if (expr.startsWith('[') && expr.endsWith(']')) {
            const inner = expr.slice(1, -1).trim();
            return inner ? splitArgsTopLevel(inner).map(el => evalExpr(el, sc)) : [];
        }
        if (expr.startsWith('(') && expr.endsWith(')') && expr.includes(',')) {
            const inner = expr.slice(1, -1).trim();
            return inner ? splitArgsTopLevel(inner).map(el => evalExpr(el, sc)) : [];
        }
        if (expr.startsWith('{') && expr.endsWith('}')) {
            const inner = expr.slice(1, -1).trim();
            if (!inner) return {};
            const items = splitArgsTopLevel(inner);
            if (items.some(it => it.includes(':'))) {
                const dict = {};
                items.forEach(it => {
                    const cIdx = it.indexOf(':');
                    if (cIdx !== -1) {
                        const k = String(evalExpr(it.slice(0, cIdx), sc));
                        dict[k] = evalExpr(it.slice(cIdx + 1), sc);
                    }
                });
                return dict;
            }
            const setVals = items.map(el => evalExpr(el, sc));
            return Array.from(new Set(setVals));
        }

        // İndeks / Anahtar erişimi: obj[idx]
        const idxMatch = expr.match(/^([a-zA-Z_]\w*)\[(.+)\]$/);
        if (idxMatch && sc[idxMatch[1]] !== undefined) {
            const obj = sc[idxMatch[1]];
            const key = evalExpr(idxMatch[2], sc);
            if (obj && obj[key] !== undefined) return obj[key];
        }

        // Yerleşik fonksiyonlar
        if (expr.startsWith('input(') && expr.endsWith(')')) return 'Deniz';
        if (expr.startsWith('int(') && expr.endsWith(')')) {
            const n = parseInt(evalExpr(expr.slice(4, -1), sc), 10);
            return isNaN(n) ? 0 : n;
        }
        if (expr.startsWith('float(') && expr.endsWith(')')) {
            const n = parseFloat(evalExpr(expr.slice(6, -1), sc));
            return isNaN(n) ? 0 : n;
        }
        if (expr.startsWith('str(') && expr.endsWith(')')) {
            return String(evalExpr(expr.slice(4, -1), sc));
        }
        if (expr.startsWith('len(') && expr.endsWith(')')) {
            const val = evalExpr(expr.slice(4, -1), sc);
            if (Array.isArray(val) || typeof val === 'string') return val.length;
            if (val && typeof val === 'object') return Object.keys(val).length;
            return 0;
        }
        if (expr.startsWith('sum(') && expr.endsWith(')')) {
            const val = evalExpr(expr.slice(4, -1), sc);
            return Array.isArray(val) ? val.reduce((acc, x) => acc + Number(x || 0), 0) : 0;
        }
        if (expr.startsWith('math.sqrt(') && expr.endsWith(')')) {
            const n = Number(evalExpr(expr.slice(10, -1), sc));
            return isNaN(n) ? 0 : Math.sqrt(n);
        }
        if (expr.startsWith('list(filter(') || expr.startsWith('list(map(')) {
            return '[Filtrelenmiş Liste]';
        }

        // İkili Aritmetik & Karşılaştırma
        const opMatch = expr.match(/^([a-zA-Z_]\w*(?:\([^)]*\))?|\d+(?:\.\d+)?)\s*(\*\*|\/\/|[\+\-\*\/%])\s*([a-zA-Z_]\w*(?:\([^)]*\))?|\d+(?:\.\d+)?)$/);
        if (opMatch) {
            const raw1 = evalExpr(opMatch[1], sc);
            const raw2 = evalExpr(opMatch[3], sc);
            const op = opMatch[2];
            if (op === '+' && (typeof raw1 === 'string' || typeof raw2 === 'string')) {
                return String(raw1) + String(raw2);
            }
            const v1 = Number(raw1);
            const v2 = Number(raw2);
            if (!isNaN(v1) && !isNaN(v2)) {
                if (op === '+') return v1 + v2;
                if (op === '-') return v1 - v2;
                if (op === '*') return v1 * v2;
                if (op === '/') return v2 !== 0 ? v1 / v2 : 0;
                if (op === '//') return v2 !== 0 ? Math.floor(v1 / v2) : 0;
                if (op === '%') return v2 !== 0 ? v1 % v2 : 0;
                if (op === '**') return Math.pow(v1, v2);
            }
        }
        return expr;
    }

    function evalCondition(cond, scope) {
        const sc = scope || vars;
        cond = (cond || '').trim();
        if (!cond) return false;
        if (/\s+and\s+/.test(cond)) {
            return cond.split(/\s+and\s+/).every(part => evalCondition(part, sc));
        }
        if (/\s+or\s+/.test(cond)) {
            return cond.split(/\s+or\s+/).some(part => evalCondition(part, sc));
        }
        if (cond.startsWith('not ')) {
            return !evalCondition(cond.slice(4), sc);
        }
        const cmp = cond.match(/^(.+?)\s*(==|!=|<=|>=|<|>)\s*(.+)$/);
        if (cmp) {
            const left = evalExpr(cmp[1], sc);
            const right = evalExpr(cmp[3], sc);
            switch (cmp[2]) {
                case '==': return left == right;
                case '!=': return left != right;
                case '<': return Number(left) < Number(right);
                case '<=': return Number(left) <= Number(right);
                case '>': return Number(left) > Number(right);
                case '>=': return Number(left) >= Number(right);
            }
        }
        return Boolean(evalExpr(cond, sc));
    }

    function formatFString(raw, scope) {
        let content = raw.slice(2, -1);
        return content.replace(/\{([^}]+)\}/g, (_, exp) => {
            const clean = exp.trim();
            const sc = scope || vars;
            if (sc[clean] !== undefined) return sc[clean];
            const ev = evalExpr(clean, sc);
            if (ev !== clean) return ev;
            return `[⚠️ NameError: name '${clean}' is not defined]`;
        });
    }

    function formatValueForPrint(val) {
        if (Array.isArray(val)) return '[' + val.map(v => typeof v === 'string' ? `'${v}'` : v).join(', ') + ']';
        if (val === true) return 'True';
        if (val === false) return 'False';
        if (val === null) return 'None';
        if (typeof val === 'object') return JSON.stringify(val);
        return String(val);
    }

    function evalPrintArgs(rawArg, scope) {
        rawArg = rawArg.trim();
        if ((rawArg.startsWith('f"') && rawArg.endsWith('"')) || (rawArg.startsWith("f'") && rawArg.endsWith("'"))) {
            return formatFString(rawArg, scope);
        }
        const parts = splitArgsTopLevel(rawArg);
        return parts.map(p => formatValueForPrint(evalExpr(p, scope))).join(' ');
    }

    function execSimpleStatement(stmt, scope) {
        const sc = scope || vars;
        stmt = (stmt || '').trim();
        if (!stmt) return null;
        if (stmt === 'break') return 'break';
        if (stmt === 'continue') return 'continue';
        if (stmt === 'pass') return null;

        const printMatch = stmt.match(/^print\s*\(([\s\S]*)\)$/);
        if (printMatch) {
            outLines.push(evalPrintArgs(printMatch[1], sc));
            return null;
        }

        const compMatch = stmt.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=|\/=|%=)\s*(.+)$/);
        if (compMatch) {
            const varName = compMatch[1];
            const op = compMatch[2];
            const rhs = Number(evalExpr(compMatch[3], sc));
            const cur = Number(sc[varName] || 0);
            if (!isNaN(rhs)) {
                if (op === '+=') sc[varName] = cur + rhs;
                else if (op === '-=') sc[varName] = cur - rhs;
                else if (op === '*=') sc[varName] = cur * rhs;
                else if (op === '/=') sc[varName] = rhs !== 0 ? cur / rhs : cur;
                else if (op === '%=') sc[varName] = rhs !== 0 ? cur % rhs : cur;
            }
            return null;
        }

        const assignMatch = stmt.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
        if (assignMatch && !/^(if|elif|else|for|while|def|class)\b/.test(stmt)) {
            sc[assignMatch[1]] = evalExpr(assignMatch[2], sc);
            return null;
        }

        const appendMatch = stmt.match(/^([a-zA-Z_]\w*)\.append\((.*)\)$/);
        if (appendMatch) {
            const listName = appendMatch[1];
            const itemVal = evalExpr(appendMatch[2], sc);
            if (sc[listName] && Array.isArray(sc[listName])) {
                sc[listName].push(itemVal);
            }
            return null;
        }
        return null;
    }

    function getIndent(rawLine) {
        const m = rawLine.match(/^(\s*)/);
        return m ? m[1].replace(/\t/g, '    ').length : 0;
    }

    function collectBlock(startIdx, parentIndent) {
        const block = [];
        let k = startIdx;
        while (k < lines.length) {
            const ct = cleanCodeLines[k];
            if (!ct) { k++; continue; }
            if (getIndent(lines[k]) <= parentIndent) break;
            block.push({ raw: lines[k], clean: ct, indent: getIndent(lines[k]) });
            k++;
        }
        return { block, nextIdx: k };
    }

    function execBlockList(blockItems, scope) {
        let idx = 0;
        while (idx < blockItems.length) {
            const item = blockItems[idx];
            const st = item.clean;
            if (!st) { idx++; continue; }

            // İç içe tek satır ya da çok satırlı if
            const inlineIf = st.match(/^if\s+(.+?)\s*:\s*(.+)$/);
            if (inlineIf) {
                if (evalCondition(inlineIf[1], scope)) {
                    const sig = execSimpleStatement(inlineIf[2], scope);
                    if (sig) return sig;
                }
                idx++;
                continue;
            }

            const sig = execSimpleStatement(st, scope);
            if (sig) return sig;
            idx++;
        }
        return null;
    }

    let i = 0;
    while (i < lines.length) {
        const trimmed = cleanCodeLines[i];
        if (!trimmed) { i++; continue; }
        const curIndent = getIndent(lines[i]);

        // def / class bloklarını tanım aşamasında gövdesini çalıştırmadan atla
        if (/^(def|class)\b/.test(trimmed)) {
            if (trimmed.endsWith(':')) {
                const { nextIdx } = collectBlock(i + 1, curIndent);
                i = nextIdx;
            } else {
                i++;
            }
            continue;
        }

        // try / except / finally / with
        if (/^(try|with)\b.*:$/.test(trimmed)) {
            const { block, nextIdx } = collectBlock(i + 1, curIndent);
            if (/^try\b/.test(trimmed)) {
                execBlockList(block, vars);
            }
            i = nextIdx;
            continue;
        }
        if (/^(except|finally)\b/.test(trimmed)) {
            const { nextIdx } = collectBlock(i + 1, curIndent);
            i = nextIdx;
            continue;
        }

        // For Döngüsü: for var in [list] veya range(...)
        const forMatch = trimmed.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+(.+):$/);
        if (forMatch) {
            const loopVar = forMatch[1];
            const iterExpr = forMatch[2].trim();
            let items = [];

            if (iterExpr.startsWith('[') && iterExpr.endsWith(']')) {
                items = evalExpr(iterExpr, vars);
            } else if (iterExpr.startsWith('range(') && iterExpr.endsWith(')')) {
                const args = iterExpr.slice(6, -1).split(',').map(s => Number(evalExpr(s.trim(), vars)));
                const start = args.length > 1 ? args[0] : 0;
                const stop = args.length > 1 ? args[1] : args[0];
                const step = args.length > 2 ? args[2] : 1;
                if (step > 0) for (let k = start; k < stop && items.length < 500; k += step) items.push(k);
                else if (step < 0) for (let k = start; k > stop && items.length < 500; k += step) items.push(k);
            } else {
                const evaluated = evalExpr(iterExpr, vars);
                items = Array.isArray(evaluated) ? evaluated : (typeof evaluated === 'string' ? evaluated.split('') : []);
            }

            const { block, nextIdx } = collectBlock(i + 1, curIndent);
            for (const itemVal of items) {
                vars[loopVar] = itemVal;
                const sig = execBlockList(block, vars);
                if (sig === 'break') break;
            }
            i = nextIdx;
            continue;
        }

        // while Döngüsü (500 iterasyon korumalı)
        const whileMatch = trimmed.match(/^while\s+(.+):$/);
        if (whileMatch) {
            const { block, nextIdx } = collectBlock(i + 1, curIndent);
            let guard = 0;
            while (evalCondition(whileMatch[1], vars) && guard < 500) {
                guard++;
                const sig = execBlockList(block, vars);
                if (sig === 'break') break;
            }
            i = nextIdx;
            continue;
        }

        // if / elif / else zinciri
        const ifMatch = trimmed.match(/^if\s+(.+):$/);
        if (ifMatch) {
            let matched = evalCondition(ifMatch[1], vars);
            const firstBlock = collectBlock(i + 1, curIndent);
            if (matched) execBlockList(firstBlock.block, vars);
            let k = firstBlock.nextIdx;
            while (k < lines.length) {
                const nextTrim = cleanCodeLines[k];
                if (!nextTrim) { k++; continue; }
                const elifM = nextTrim.match(/^elif\s+(.+):$/);
                const elseM = nextTrim.match(/^else\s*:$/);
                if (elifM && getIndent(lines[k]) === curIndent) {
                    const b = collectBlock(k + 1, curIndent);
                    if (!matched && evalCondition(elifM[1], vars)) {
                        matched = true;
                        execBlockList(b.block, vars);
                    }
                    k = b.nextIdx;
                } else if (elseM && getIndent(lines[k]) === curIndent) {
                    const b = collectBlock(k + 1, curIndent);
                    if (!matched) {
                        matched = true;
                        execBlockList(b.block, vars);
                    }
                    k = b.nextIdx;
                    break;
                } else {
                    break;
                }
            }
            i = k;
            continue;
        }

        // Tek satırlık if
        const inlineIf = trimmed.match(/^if\s+(.+?)\s*:\s*(.+)$/);
        if (inlineIf) {
            if (evalCondition(inlineIf[1], vars)) {
                execSimpleStatement(inlineIf[2], vars);
            }
            i++;
            continue;
        }

        execSimpleStatement(trimmed, vars);
        i++;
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

    const lines = code.split('\n');
    let printed = false;

    // C# Değişkenlerini ve işlemlerini dinamik topla
    const vars = {};
    lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || !trimmed) return;

        // int bakiye = 1500; veya string isim = "Deniz";
        const declMatch = trimmed.match(/(?:int|double|float|decimal|string|var|bool)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*([^;]+);?/);
        if (declMatch) {
            const varName = declMatch[1];
            let val = declMatch[2].trim();
            if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
                vars[varName] = val.slice(1, -1);
            } else if (!isNaN(Number(val))) {
                vars[varName] = Number(val);
            } else {
                vars[varName] = val;
            }
        }

        // bakiye -= cekim; veya bakiye += 100;
        const opMatch = trimmed.match(/([a-zA-Z_][a-zA-Z0-9_]*)\s*(-=|\+=|\*=|\/=)\s*([^;]+);?/);
        if (opMatch) {
            const varName = opMatch[1];
            const op = opMatch[2];
            const rightSide = opMatch[3].trim();
            const rightVal = vars[rightSide] !== undefined ? vars[rightSide] : Number(rightSide);
            if (typeof vars[varName] === 'number' && typeof rightVal === 'number') {
                if (op === '-=') vars[varName] -= rightVal;
                else if (op === '+=') vars[varName] += rightVal;
                else if (op === '*=') vars[varName] *= rightVal;
                else if (op === '/=') vars[varName] /= rightVal;
            }
        }
    });

    lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || !trimmed) return;

        const cwMatch = trimmed.match(/Console\.WriteLine\s*\((.*)\)\s*;?/);
        if (cwMatch) {
            printed = true;
            let rawArg = cwMatch[1].trim();
            let outText = rawArg;
            if ((rawArg.startsWith('"') && rawArg.endsWith('"')) || (rawArg.startsWith('$"') && rawArg.endsWith('"'))) {
                outText = rawArg.startsWith('$"') ? rawArg.slice(2, -1) : rawArg.slice(1, -1);
                
                // C# String interpolation {degisken} çözücü
                outText = outText.replace(/\{([^}]+)\}/g, (match, expr) => {
                    const cleanExpr = expr.trim();
                    if (vars[cleanExpr] !== undefined) {
                        return vars[cleanExpr];
                    }
                    if (cleanExpr === 'ogrenci') return (userName || "Geliştirici");
                    if (cleanExpr === 'xp') return (userXp || 450);
                    if (cleanExpr === 'tamamlananDers') return "12";
                    if (cleanExpr === 'toplamPuan') return "600";
                    return match;
                });

                outText = outText
                    .replace(/\\n/g, "\n")
                    .replace(/\\t/g, "    ");
            }
            outputConsole.innerHTML += `<div class="term-line term-out" style="color:#e2e8f0; white-space:pre-wrap; margin-bottom:3px;">${escapeHtml(outText)}</div>`;
        }
    });

    if (!printed) {
        const cleanCode = stripCodeComments(code, 'csharp').trim();
        const hasValidStructure = /\b(using|namespace|class|struct|interface|enum|public|private|protected|internal|static|const|readonly|virtual|override|abstract|void|int|double|float|decimal|string|bool|char|var|if|else|switch|for|foreach|while|do|try|catch|finally|return|new|Console\.WriteLine|Console\.Write|List<|Dictionary<|DateTime|Math\.)\b/i.test(cleanCode) && /[;{}]/.test(cleanCode);
        if (!hasValidStructure && cleanCode) {
            const firstToken = cleanCode.split(/\s+/)[0] || 'code';
            const errMsg = !/[;{}]/.test(cleanCode)
                ? `CS1002: ; expected`
                : `CS0103: The name '${firstToken}' does not exist in the current context`;
            outputConsole.innerHTML += `<div class="term-line term-err" style="color:#f43f5e; font-weight:bold; margin-top:6px;"><i class="fa-solid fa-circle-xmark"></i> ${escapeHtml(errMsg)}</div>`;
            window.lastRunCodeState = { lang: 'csharp', hasError: true, error: errMsg, output: '' };
            return;
        }
        outputConsole.innerHTML += `
            <div class="term-line term-success" style="color:#a855f7;">
                [Build succeeded. 0 Warning(s), 0 Error(s). Process terminated with exit code 0.]
            </div>
        `;
        window.lastRunCodeState = { lang: 'csharp', hasError: false, error: null, output: 'Build Succeeded' };
    } else {
        window.lastRunCodeState = { lang: 'csharp', hasError: false, error: null, output: 'Success' };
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

    const upper = code.toUpperCase();
    if (upper.includes("CREATE TABLE")) {
        outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8; margin-bottom:6px;">CREATE TABLE &bull; OK (Tablo oluşturuldu)</div>`;
    }
    if (upper.includes("INSERT INTO")) {
        outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8; margin-bottom:6px;">INSERT 0 4 &bull; OK (4 kayıt başarıyla eklendi)</div>`;
    }
    if (upper.includes("TRUNCATE")) {
        outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8; margin-bottom:6px;">TRUNCATE TABLE &bull; OK (Tablo verileri sıfırlandı)</div>`;
    }
    if (/\b(BEGIN|COMMIT|ROLLBACK)\b/.test(upper)) {
        outputConsole.innerHTML += `<div class="term-line term-success" style="color:#38bdf8; margin-bottom:6px;">TRANSACTION &bull; OK (İşlem bloğu yürütüldü)</div>`;
    }
    const hasValidSql = /\b(SELECT|INSERT|CREATE|UPDATE|DELETE|DROP|ALTER|WITH|TRUNCATE|BEGIN|COMMIT|ROLLBACK|EXPLAIN|GRANT|REVOKE|PRIMARY\s+KEY|FOREIGN\s+KEY|REFERENCES|NOT\s+NULL)\b/i.test(upper);
    if (!hasValidSql) {
        const cleanCode = stripCodeComments(code, 'sql').trim();
        const firstToken = cleanCode.split(/\s+/)[0] || 'token';
        const errMsg = `ERROR: syntax error at or near "${firstToken}"`;
        outputConsole.innerHTML += `<div class="term-line term-err" style="color:#f43f5e; font-weight:bold; margin-top:6px;"><i class="fa-solid fa-circle-xmark"></i> ${escapeHtml(errMsg)}</div>`;
        window.lastRunCodeState = { lang: 'sql', hasError: true, error: errMsg, output: '' };
        return;
    }

    if (upper.includes("SELECT")) {
        outputConsole.innerHTML += `
            <div style="background:rgba(15,23,42,0.9); border:1px solid rgba(56,189,248,0.3); border-radius:8px; padding:10px; margin-top:8px; font-family:'Fira Code', monospace; font-size:12.5px;">
                <div style="color:#38bdf8; font-weight:bold; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:4px; display:flex;">
                    <span style="width:40px;">ID</span>
                    <span style="width:100px;">AD</span>
                    <span style="width:90px;">DIL</span>
                    <span style="width:60px;">PUAN</span>
                </div>
                <div style="color:#e2e8f0; padding-top:6px; display:flex; flex-direction:column; gap:4px;">
                    <div style="display:flex;"><span style="width:40px;">1</span><span style="width:100px;">Burak</span><span style="width:90px; color:#f97316;">HTML</span><span style="width:60px; color:#22c55e;">95</span></div>
                    <div style="display:flex;"><span style="width:40px;">2</span><span style="width:100px;">Ayşe</span><span style="width:90px; color:#4ade80;">Python</span><span style="width:60px; color:#22c55e;">92</span></div>
                    <div style="display:flex;"><span style="width:40px;">4</span><span style="width:100px;">Deniz</span><span style="width:90px; color:#0ea5e9;">SQL</span><span style="width:60px; color:#22c55e;">98</span></div>
                </div>
                <div style="color:#94a3b8; font-size:11px; margin-top:8px; border-top:1px solid rgba(255,255,255,0.1); padding-top:4px;">
                    (3 rows returned in 1.42 ms)
                </div>
            </div>
        `;
    }
    window.lastRunCodeState = { lang: 'sql', hasError: false, error: null, output: 'Query OK' };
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

    const lines = code.split('\n');
    let printed = false;

    lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || !trimmed) return;

        if (trimmed.includes("std::cout")) {
            printed = true;
            const matches = trimmed.match(/"([^"]*)"/g);
            if (matches) {
                const text = matches.map(m => m.slice(1, -1)).join(' ')
                    .replace(/\\n/g, "\n")
                    .replace(/\\t/g, "    ");
                outputConsole.innerHTML += `<div class="term-line term-out" style="color:#e2e8f0; white-space:pre-wrap; margin-bottom:3px;">${escapeHtml(text)}</div>`;
            }
        }
    });

    if (!printed) {
        const cleanCode = stripCodeComments(code, 'cpp').trim();
        const hasValidStructure = /(#include\b|\busing\s+namespace\b|\bstd::|\b(int|double|float|char|bool|void|auto|const|constexpr|static|unsigned|long|short|size_t|class|struct|public|private|protected|virtual|override|template|typename|if|else|switch|for|while|do|return|new|delete|nullptr|main)\b)/i.test(cleanCode) && (/#include\b/.test(cleanCode) || /[;{}]/.test(cleanCode));
        if (!hasValidStructure && cleanCode) {
            const firstToken = cleanCode.split(/\s+/)[0] || 'token';
            const errMsg = (!/#include\b/.test(cleanCode) && !/[;{}]/.test(cleanCode))
                ? `error: expected ';' before end of input`
                : `error: '${firstToken}' was not declared in this scope`;
            outputConsole.innerHTML += `<div class="term-line term-err" style="color:#f43f5e; font-weight:bold; margin-top:6px;"><i class="fa-solid fa-circle-xmark"></i> ${escapeHtml(errMsg)}</div>`;
            window.lastRunCodeState = { lang: 'cpp', hasError: true, error: errMsg, output: '' };
            return;
        }
        outputConsole.innerHTML += `
            <div class="term-line term-success" style="color:#38bdf8;">
                [Compilation Finished Successfully. Process returned 0 (0x0).]
            </div>
        `;
        window.lastRunCodeState = { lang: 'cpp', hasError: false, error: null, output: 'Compilation Succeeded' };
    } else {
        window.lastRunCodeState = { lang: 'cpp', hasError: false, error: null, output: 'Success' };
    }
}

// IDE'deki hataları dinle ve uyar
window.addEventListener('message', function(e) {
    if (e.data && e.data.type === 'js_error') {
        alert("⚠️ Hata Yakalandı: " + e.data.message);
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

    // 1. HTML Kontrolleri (yorumlar temizlenmiş cleanTrimmed üzerinden denetlenir; cevabı doğrudan sızdırmaz)
    if (langKey === 'html') {
        for (let rule of mustInclude) {
            const ruleLower = rule.toLowerCase();
            if (ruleLower === '<h1' || ruleLower === '<h1>') {
                if (!/<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Görevde istenen ana başlık etiketi eksik veya doğru kapatılmamış. Teori bölümündeki başlık etiketini kontrol edin." };
                }
            } else if (ruleLower === '<p' || ruleLower === '<p>') {
                if (!/<p\b[^>]*>[\s\S]*?<\/p>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Görevde istenen paragraf etiketi eksik veya doğru kapatılmamış. Teori bölümünü gözden geçirin." };
                }
            } else if (ruleLower === '<b' || ruleLower === '<b>' || ruleLower === '</b>') {
                if (!/<(b|strong)\b[^>]*>[\s\S]*?<\/(b|strong)>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Metni kalınlaştırmak için gereken vurgu etiketi eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<ul' || ruleLower === '<ul>') {
                if (!/<ul\b[^>]*>[\s\S]*?<\/ul>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Sırasız liste kapsayıcı etiketi eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<li' || ruleLower === '<li>') {
                if (!/<li\b[^>]*>[\s\S]*?<\/li>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Liste içine en az bir liste öğesi etiketi eklemelisiniz." };
                }
            } else if (ruleLower === '<a' || ruleLower === 'href=') {
                if (!/<a\b[^>]*href\s*=\s*['"][^'"]+['"][^>]*>[\s\S]*?<\/a>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Bağlantı etiketi veya yönlendirme (href) özniteliği eksik." };
                }
            } else if (ruleLower === '<img' || ruleLower === 'src=') {
                if (!/<img\b[^>]*src\s*=\s*['"][^'"]+['"][^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Görsel etiketi veya kaynak yolu (src) özniteliği eksik." };
                }
            } else if (ruleLower === '<table' || ruleLower === '<table>') {
                if (!/<table\b[^>]*>[\s\S]*?<\/table>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Tablo kapsayıcı etiketi eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<form' || ruleLower === '<form>') {
                if (!/<form\b[^>]*>[\s\S]*?<\/form>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Form kapsayıcı etiketi eksik veya doğru kapatılmamış." };
                }
            } else if (ruleLower === '<input') {
                if (!/<input\b[^>]*>/i.test(cleanTrimmed)) {
                    return { valid: false, error: "Form içine bir kullanıcı veri giriş alanı etiketi eklemelisiniz." };
                }
            } else {
                if (!normClean.includes(normalizeSpaces(rule))) {
                    return { valid: false, error: lesson.errorMsg || "Kodunuzda görevdeki beklenen yapı eksik. Teori kartını kontrol ederek tekrar deneyin." };
                }
            }
        }
    }
    // 2. Python Kontrolleri
    else if (langKey === 'python') {
        for (let rule of mustInclude) {
            const rLow = rule.toLowerCase();
            if (rLow === '#') {
                const hasUserComment = code.split('\n').some(l => {
                    const t = l.trim();
                    return l.includes('#') && !t.startsWith('# GÖREV:');
                });
                if (!hasUserComment) {
                    return { valid: false, error: lesson.errorMsg || "Lütfen '#' işareti ile kendi yorum satırınızı ekleyin." };
                }
            } else if (rLow === 'print') {
                if (!/print\s*\([^)]+\)/.test(cleanTrimmed)) {
                    return { valid: false, error: "Lütfen print(...) fonksiyonu ile ekrana geçerli bir çıktı yazdırın." };
                }
            } else if (rLow.includes("f'") || rLow.includes('f"')) {
                if (!/f["'][\s\S]*?\{[^}]+\}[\s\S]*?["']/.test(cleanTrimmed)) {
                    return { valid: false, error: "Lütfen f-string (f'...' veya f\"...\") içinde süslü parantez {değişken} kullanarak formatlama yapın." };
                }
            } else if (rLow === 'for') {
                if (!/for\s+[a-zA-Z_]\w*(?:\s*,\s*[a-zA-Z_]\w*)*\s+in\s+.+:/.test(cleanTrimmed)) {
                    return { valid: false, error: "Lütfen geçerli bir for döngüsü (for eleman in liste:) yapısı kurun." };
                }
            } else if (rLow === 'def') {
                if (!/def\s+[a-zA-Z_]\w*\s*\([^)]*\)\s*:/.test(cleanTrimmed)) {
                    return { valid: false, error: "Lütfen def anahtar kelimesi ile bir fonksiyon tanımlayın (def fonksiyon_adi():)." };
                }
            } else if (rLow === 'with open') {
                if (!/with\s+open\s*\(/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Lütfen 'with open(...)' yapısını kullanın." };
                }
            } else if (rLow === 'def ses') {
                if (!/def\s+ses\w*\s*\(/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Lütfen sınıflar içinde 'def ses_cikar(self):' metodunu tanımlayın." };
                }
            } else {
                if (!cleanLower.replace(/\s+/g, ' ').includes(rLow.replace(/\s+/g, ' '))) {
                    return { valid: false, error: lesson.errorMsg || `Kodunuzda '${rule}' ifadesi eksik!` };
                }
            }
        }
    }
    // 3. CSS Kontrolleri
    else if (langKey === 'css') {
        for (let rule of mustInclude) {
            const rLow = rule.toLowerCase();
            if (rLow === 'rem') {
                if (!/\d+(?:\.\d+)?\s*rem\b/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Lütfen 'rem' birimini kullanarak boyutlandırma yapın (ör: 2rem)." };
                }
            } else if (rLow === '--' || rLow === '--ana-renk') {
                if (!/--[a-zA-Z0-9_-]+\s*:/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Lütfen :root içinde bir CSS değişkeni (--ana-renk: ...;) tanımlayın." };
                }
            } else {
                if (!normClean.includes(normalizeSpaces(rule))) {
                    return { valid: false, error: lesson.errorMsg || `CSS kodunuzda '${rule}' kuralı eksik!` };
                }
            }
        }
    }
    // 4. Diğer Diller (JavaScript, SQL, C#, C++)
    else {
        if (langKey === 'cpp' && Number(lesson.id) === 11) {
            if (!/\b(?:int|void|double|float|bool|char|auto|std::string)\s+(?!main\b)[a-zA-Z_]\w*\s*\([^)]*\)/.test(cleanTrimmed)) {
                return { valid: false, error: "Lütfen main() dışında kendi fonksiyonunuzu tanımlayın." };
            }
        }
        for (let rule of mustInclude) {
            const rLow = rule.toLowerCase();
            if (rLow === '//' || rLow === '/*' || rLow === '<!--' || rLow === '--') {
                if (!code.toLowerCase().includes(rLow)) {
                    return { valid: false, error: lesson.errorMsg || `Kodunuzda '${rule}' yorum ifadesi bulunamadı!` };
                }
            } else if ((rLow === 'int arr[' || rLow === 'int[') && langKey === 'cpp') {
                if (!/\bint\s+[a-zA-Z_]\w*\s*\[/.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Lütfen sabit boyutlu bir int dizisi (örn: int dizi[3] = {10, 20, 30};) tanımlayın." };
                }
            } else if (rLow === 'convert' && langKey === 'csharp') {
                if (!/\b(?:Convert\.|[a-zA-Z_]\w*\.Parse\s*\()/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Lütfen Convert veya Parse kullanarak tür dönüşümü yapın." };
                }
            } else if (rLow === 'right join' && langKey === 'sql') {
                if (!/\b(?:RIGHT\s+(?:OUTER\s+)?JOIN|FULL\s+(?:OUTER\s+)?JOIN)\b/i.test(cleanTrimmed)) {
                    return { valid: false, error: lesson.errorMsg || "Lütfen RIGHT JOIN veya FULL OUTER JOIN kullanın." };
                }
            } else {
                if (!normClean.includes(normalizeSpaces(rule))) {
                    return { valid: false, error: lesson.errorMsg || `Kodunuzda '${rule}' ifadesi bulunamadı!` };
                }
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
            showCoddyDialog("", {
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
            showCoddyDialog("", {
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
        showCoddyDialog("", {
            source: "COD+ IDE · Sistem Doğrulama",
            kind: "error",
            title: "Kod Alanı Boş",
            errorDetail: "Editörde çalıştırılabilir bir kod bulunamadı.",
            body: "Dersi tamamlamak için görevde istenen kodu editöre yazıp 'Çalıştır' butonuna basın."
        });
        return;
    }
    if (lesson.initialCode && rawEditorText.trim() === lesson.initialCode.trim()) {
        showCoddyDialog("", {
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
        showCoddyDialog("", {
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
        showCoddyDialog("", {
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
        showCoddyDialog("", {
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

    // 6. Başarılı! Dersi tamamla ve Coddy ödülü ver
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
    updateCoddyStats();

    const rewXpEl = document.getElementById("coddy-rew-xp");
    const rewGemsEl = document.getElementById("coddy-rew-gems");
    if (rewXpEl) rewXpEl.innerHTML = `<span class="rew-icon">⭐</span> +${earnedXp} XP${xpMult > 1 ? ' (2x!)' : ''}`;
    if (rewGemsEl) rewGemsEl.innerHTML = `<span class="rew-icon">💎</span> +${earnedGems} Elmas`;

    // Kutlama Modalı Göster
    const title = isLastLesson ? "Tebrikler! Tüm Kurs Bitti! 🎓" : "Harika Kodladın! 🎉";
    const baseDesc = isLastLesson
        ? `Tüm temelleri ustalıkla tamamladın! (+${earnedXp} XP, +${earnedGems} Elmas)`
        : `"${lesson.title}" dersini başarıyla tamamladın. +${earnedXp} XP ve +${earnedGems} Elmas kazandın!`;
    showCoddyCelebration(title, baseDesc + (streakNote ? ` ${streakNote}` : ""));
}

function showCoddyCelebration(title, desc) {
    const modal = document.getElementById("coddy-modal");
    if(!modal) {
        renderRoadmap();
        switchView('map');
        return;
    }

    document.getElementById("coddy-modal-title").innerText = title;
    document.getElementById("coddy-modal-desc").innerText = desc;

    // Sonraki derse doğrudan geçiş butonu yönetimi
    const nextBtn = document.getElementById("coddy-btn-next-lesson");
    const nextText = document.getElementById("coddy-next-text");
    if (nextBtn) {
        if (currentLessonId < 30) {
            nextBtn.style.display = "flex";
            if (nextText) nextText.innerText = `Sonraki Derse Geç (${currentLessonId + 1}. Ders) 🚀`;
        } else {
            nextBtn.style.display = "none";
        }
    }

    modal.classList.remove("hidden");
}

function goToNextLessonDirectly(fromCelebration = false) {
    const modal = document.getElementById("coddy-modal");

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

function closeCoddyModal() {
    const modal = document.getElementById("coddy-modal");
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
    updateCoddyStats();
    return {
        lostHeart,
        mistakesUsed: heartMistakeCount,
        remainingBeforeLoss: MISTAKES_PER_HEART - heartMistakeCount,
        heartsLeft: userHearts
    };
}

function updateCoddyStats() {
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
    updateCoddyStats();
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
            updateCoddyStats();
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

const SHOP_CODDY_THEMES = {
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
    ownedCoddyThemes: ['cyber_blue'],
    equippedCoddyTheme: 'cyber_blue'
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
            if (!Array.isArray(shopState.ownedCoddyThemes) || !shopState.ownedCoddyThemes.includes('cyber_blue')) {
                shopState.ownedCoddyThemes = ['cyber_blue', ...(shopState.ownedCoddyThemes || [])];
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
    updateCoddyStats();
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
        updateCoddyStats();
        return { status: 'frozen', freezesLeft: shopState.streakFreezes };
    }
    if (userStreak > 0) {
        shopState.brokenStreak = userStreak;
        userStreak = 0;
        saveShopState();
        saveUserProfileToStorage();
        updateCoddyStats();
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
    updateCoddyStats();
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
    updateCoddyStats();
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
    updateCoddyStats();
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
    updateCoddyStats();
    renderShopModalContent();
}

function applyCoddyTheme() {
    const theme = SHOP_CODDY_THEMES[shopState.equippedCoddyTheme] || SHOP_CODDY_THEMES.cyber_blue;
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    const selectors = '#sidebar-ai-trigger svg, .coddy-mascot-banner svg, #coddy-modal svg, #coddy-ai-widget svg';
    document.querySelectorAll(selectors).forEach(svg => {
        svg.querySelectorAll('[fill], [stroke]').forEach(node => {
            if (node.dataset && node.dataset.coddyAccent === '1') {
                if (node.getAttribute('fill') && node.getAttribute('fill') !== 'none') node.setAttribute('fill', theme.accent);
                if (node.getAttribute('stroke') && node.getAttribute('stroke') !== 'none') node.setAttribute('stroke', theme.accent);
                return;
            }
            const f = (node.getAttribute('fill') || '').toLowerCase();
            const s = (node.getAttribute('stroke') || '').toLowerCase();
            if (f === '#00f2fe' || s === '#00f2fe') {
                if (node.dataset) node.dataset.coddyAccent = '1';
                if (f === '#00f2fe') node.setAttribute('fill', theme.accent);
                if (s === '#00f2fe') node.setAttribute('stroke', theme.accent);
            }
        });
    });
}

function buyOrEquipCoddyTheme(themeId) {
    const theme = SHOP_CODDY_THEMES[themeId];
    if (!theme) return;
    if (!shopState.ownedCoddyThemes.includes(themeId)) {
        if (userGems < theme.price) {
            showShopToast(`Yetersiz elmas! ${theme.name} teması için ${theme.price} 💎 gerekiyor.`, true);
            return;
        }
        userGems -= theme.price;
        shopState.ownedCoddyThemes.push(themeId);
        shopState.equippedCoddyTheme = themeId;
        showShopToast(`COD+ Asistan "${theme.name}" teması açıldı ve uygulandı!`);
    } else {
        shopState.equippedCoddyTheme = themeId;
        showShopToast(`COD+ Asistan "${theme.name}" teması seçildi!`);
    }
    applyCoddyTheme();
    saveShopState();
    saveUserProfileToStorage();
    updateCoddyStats();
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
    updateCoddyStats();
    showShopToast(`💎 Başarılı! ${pack.name} ile hesabına +${totalGems} Elmas eklendi!`);
    renderShopModalContent();
}

function switchShopTab(tabName) {
    shopActiveTab = tabName;
    ['boosts', 'frames', 'coddy', 'buygems'].forEach(t => {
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
    } else if (shopActiveTab === 'coddy') {
        container.innerHTML = Object.values(SHOP_CODDY_THEMES).map(th => {
            const owned = shopState.ownedCoddyThemes.includes(th.id);
            const equipped = shopState.equippedCoddyTheme === th.id;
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
                    <button type="button" class="shop-buy-btn ${equipped ? 'equipped' : ''}" onclick="buyOrEquipCoddyTheme('${th.id}')">${btnLabel}</button>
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
    updateCoddyStats();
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
const coddyQuotes = [
    "Harika gidiyorsun! Kod yazmak gerçek bir süper güçtür! 🦸‍♂️",
    "Bugün 1 ders tamamla ve serini alevlendir! 🔥",
    "Ben COD+! Takıldığında Dijital Kitaba göz atabilirsin 📖",
    "Kodun çalışmadığında pes etme, her hata seni daha iyi bir yazılımcı yapar! 💡",
    "HTML iskelet, CSS kıyafet, JavaScript ise ruh demektir! 🎨",
    "Seninle kod yazmayı çok seviyorum, sınırları aşmaya devam et! 🚀"
];
let coddyQuoteIndex = 0;

function interactWithCoddy() {
    const speechEl = document.getElementById("coddy-speech");
    if(!speechEl) return;

    coddyQuoteIndex = (coddyQuoteIndex + 1) % coddyQuotes.length;
    speechEl.innerText = `"${coddyQuotes[coddyQuoteIndex]}"`;

    const banner = document.querySelector(".coddy-mascot-banner");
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
        alert("⚠️ Görünüşe göre bu projede biraz zorlandın. Hiç sorun değil! Konuları pekiştirmen için haritada sana özel 'Alıştırma Dersleri' kilidini açtım. Lütfen haritadan o dersleri tamamla.");
        
        // Hangi projede kaldığına göre ilgili alıştırma derslerini görünür yap
        let practiceId = 0;
        if (lesson.id === 10) practiceId = 101;
        if (lesson.id === 20) practiceId = 201;
        if (lesson.id === 30) practiceId = 301;
        
        // İlgili alıştırma derslerinin gizliliğini kaldır
        courseData.forEach(l => {
            if (l.id === practiceId || l.id === practiceId + 1) {
                l.isHidden = false;
            }
        });
        
        // Kullanıcıyı o alıştırmaya zorla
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
    updateCoddyStats();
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
        localStorage.setItem("codplus_user_profile", JSON.stringify(userProfile));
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
    if (avatarDisplay) avatarDisplay.innerText = emoji;
    const avatarBtns = document.querySelectorAll(".avatar-opt-btn");
    avatarBtns.forEach(btn => {
        if (btn.innerText.includes(emoji)) {
            btn.classList.add("active");
            btn.style.borderColor = "#38bdf8";
        } else {
            btn.classList.remove("active");
            btn.style.borderColor = "rgba(255,255,255,0.15)";
        }
    });
}

function renderFriendsList() {
    const container = document.getElementById("friends-list-container");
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
    renderFriendsList();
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

    renderFriendsList();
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
    opponent: 'burak_coder',
    questions: [],
    currentIndex: 0,
    userScore: 0,
    oppScore: 0,
    timer: 15,
    timerInterval: null
};

function openDuelModal() {
    const modal = document.getElementById("duel-modal");
    if (!modal) return;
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

    // Seçilen dile ait 5 soru getir (Zero Cross-Contamination!)
    if (typeof getDuelQuestionsForLanguage === 'function') {
        duelState.questions = getDuelQuestionsForLanguage(duelState.lang, 5);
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
    document.getElementById("duel-active-lang").innerText = duelState.lang.toUpperCase();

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

    // Rakip (Akran) Simülasyonu: %70 ihtimalle doğru cevaplar
    const oppIsCorrect = Math.random() < 0.70;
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
        rewardsRow.innerHTML = `<div class="coddy-reward-pill"><span class="rew-icon">⭐</span> +${winXp} XP${xpMult > 1 ? ' (2x!)' : ''}</div><div class="coddy-reward-pill"><span class="rew-icon">💎</span> +15 Elmas</div>`;
        rewardsRow.style.display = "flex";
        userXp += winXp;
        userGems += 15;
    } else if (isDraw) {
        const drawXp = 20 * xpMult;
        iconEl.innerText = "🤝";
        titleEl.innerText = "Nefes Kesen Beraberlik!";
        descEl.innerHTML = `Skor: <strong>${duelState.userScore} - ${duelState.oppScore}</strong><br>İki taraf da eşit başarı gösterdi.`;
        rewardsRow.innerHTML = `<div class="coddy-reward-pill"><span class="rew-icon">⭐</span> +${drawXp} XP${xpMult > 1 ? ' (2x!)' : ''}</div><div class="coddy-reward-pill"><span class="rew-icon">💎</span> +5 Elmas</div>`;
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
    updateCoddyStats();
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

            <div style="border-top:1px solid var(--glass-border); padding-top:12px; margin-top:8px;">
                ${actionBtnHtml}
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
    if (noteEl) noteEl.value = savedNote;
    if (codeEl) codeEl.value = savedCode;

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

    const tasks = getTasks();
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    task.status = "review";
    task.submissionNote = note;
    task.codeSnippet = code;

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
// TAŞINABİLİR / SÜRÜKLENEBİLİR CODDY AI ASİSTANI
// ============================================================

let isCoddyAiMinimized = false;

function getAiPersonaMeta(mode = null) {
    const resolved = mode || (typeof resolveCoddyAiMode === "function" ? resolveCoddyAiMode("", null) : "general_assistant");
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
    const titleEl = document.getElementById("coddy-ai-title-text");
    const badgeEl = document.getElementById("coddy-ai-brand-badge");
    const inputEl = document.getElementById("coddy-ai-input");
    if (titleEl) titleEl.innerText = meta.name;
    if (badgeEl) {
        badgeEl.innerText = meta.badge;
        badgeEl.style.color = meta.color;
    }
    if (inputEl) inputEl.placeholder = meta.placeholder;
    return meta;
}

const CODDY_AI_LAYOUT_KEY = "codplus_ai_widget_layout";
const CODDY_AI_MIN_W = 310;
const CODDY_AI_MIN_H = 320;
const CODDY_AI_DEFAULT_W = 380;
const CODDY_AI_DEFAULT_H = 520;
let isCoddyAiExpanded = false;
let coddyAiRestoreRect = null;

function getDefaultCoddyAiRect(vw = window.innerWidth, vh = window.innerHeight) {
    const isMobile = vw <= 768;
    const width = isMobile ? Math.max(280, vw - 16) : CODDY_AI_DEFAULT_W;
    const height = isMobile ? Math.min(490, Math.max(300, vh - 80)) : CODDY_AI_DEFAULT_H;
    return clampCoddyAiRect({
        left: isMobile ? 8 : 95,
        top: isMobile ? 10 : 85,
        width,
        height
    }, vw, vh);
}

function clampCoddyAiRect(rect, vw = window.innerWidth, vh = window.innerHeight) {
    const margin = 8;
    const maxW = Math.max(260, vw - margin * 2);
    const maxH = Math.max(220, vh - margin * 2);
    const minW = Math.min(CODDY_AI_MIN_W, maxW);
    const minH = Math.min(CODDY_AI_MIN_H, maxH);

    const width = Math.round(Math.max(minW, Math.min(rect.width || CODDY_AI_DEFAULT_W, maxW)));
    const height = Math.round(Math.max(minH, Math.min(rect.height || CODDY_AI_DEFAULT_H, maxH)));
    const maxLeft = Math.max(margin, vw - width - margin);
    const maxTop = Math.max(margin, vh - height - margin);
    const left = Math.round(Math.max(margin, Math.min(rect.left ?? margin, maxLeft)));
    const top = Math.round(Math.max(margin, Math.min(rect.top ?? margin, maxTop)));

    return { left, top, width, height };
}

function computeCoddyAiResizedRect(startRect, dir, dx, dy, vw = window.innerWidth, vh = window.innerHeight) {
    const margin = 8;
    const maxW = Math.max(260, vw - margin * 2);
    const maxH = Math.max(220, vh - margin * 2);
    const minW = Math.min(CODDY_AI_MIN_W, maxW);
    const minH = Math.min(CODDY_AI_MIN_H, maxH);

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
        const availH = Math.max(minH, vh - margin - top);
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
        width: Math.round(widget.offsetWidth || r.width || CODDY_AI_DEFAULT_W),
        height: Math.round(widget.offsetHeight || r.height || CODDY_AI_DEFAULT_H)
    };
}

function applyCoddyAiRect(widget, rect) {
    if (!widget || !rect) return;
    widget.style.left = `${rect.left}px`;
    widget.style.top = `${rect.top}px`;
    widget.style.width = `${rect.width}px`;
    if (!isCoddyAiMinimized) {
        widget.style.height = `${rect.height}px`;
    }
}

function saveCoddyAiLayout(widget) {
    if (!widget) return;
    try {
        const current = readWidgetRect(widget);
        const heightToSave = isCoddyAiMinimized && coddyAiRestoreRect
            ? coddyAiRestoreRect.height
            : current.height;
        localStorage.setItem(CODDY_AI_LAYOUT_KEY, JSON.stringify({
            left: current.left,
            top: current.top,
            width: current.width,
            height: heightToSave,
            expanded: isCoddyAiExpanded
        }));
    } catch (e) {}
}

function loadCoddyAiLayout() {
    try {
        const raw = localStorage.getItem(CODDY_AI_LAYOUT_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
    } catch (e) {}
    return null;
}

function updateCoddyAiExpandBtn() {
    const widget = document.getElementById("coddy-ai-widget");
    const btn = document.getElementById("coddy-ai-expand-btn");
    if (widget) {
        widget.classList.toggle("ai-expanded", isCoddyAiExpanded);
    }
    if (btn) {
        btn.innerHTML = isCoddyAiExpanded
            ? '<i class="fa-solid fa-compress"></i>'
            : '<i class="fa-solid fa-expand"></i>';
        btn.title = isCoddyAiExpanded ? "Eski Boyuta Al" : "Pencereyi Büyüt";
    }
}

function toggleCoddyAiWidget() {
    const widget = document.getElementById("coddy-ai-widget");
    if (!widget) return;
    if (widget.classList.contains("hidden")) {
        widget.classList.remove("hidden");
        syncAiWidgetIdentity();

        const saved = loadCoddyAiLayout();
        if (saved) {
            isCoddyAiExpanded = Boolean(saved.expanded);
            const clamped = clampCoddyAiRect(saved);
            if (!isCoddyAiMinimized) {
                coddyAiRestoreRect = clamped;
            }
            applyCoddyAiRect(widget, clamped);
        } else {
            const defRect = getDefaultCoddyAiRect();
            applyCoddyAiRect(widget, defRect);
        }

        updateCoddyAiExpandBtn();
        initDraggableCoddyAi();
    } else {
        widget.classList.add("hidden");
    }
}

function minimizeCoddyAiWidget() {
    const widget = document.getElementById("coddy-ai-widget");
    const body = document.getElementById("coddy-ai-body");
    if (!widget || !body) return;

    if (!isCoddyAiMinimized) {
        coddyAiRestoreRect = readWidgetRect(widget);
        isCoddyAiMinimized = true;
        body.style.display = "none";
        widget.style.height = "46px";
        widget.classList.add("ai-minimized");
    } else {
        isCoddyAiMinimized = false;
        widget.classList.remove("ai-minimized");
        body.style.display = "flex";
        const baseRect = coddyAiRestoreRect || readWidgetRect(widget);
        const clamped = clampCoddyAiRect({
            left: parseFloat(widget.style.left) || baseRect.left,
            top: parseFloat(widget.style.top) || baseRect.top,
            width: parseFloat(widget.style.width) || baseRect.width,
            height: baseRect.height || CODDY_AI_DEFAULT_H
        });
        applyCoddyAiRect(widget, clamped);
    }
}

function toggleExpandCoddyAiWidget() {
    const widget = document.getElementById("coddy-ai-widget");
    if (!widget) return;

    if (isCoddyAiMinimized) {
        minimizeCoddyAiWidget();
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (!isCoddyAiExpanded) {
        coddyAiRestoreRect = readWidgetRect(widget);
        const expW = Math.min(780, Math.max(300, vw - 32));
        const expH = Math.min(740, Math.max(320, vh - 32));
        const expandedRect = clampCoddyAiRect({
            left: Math.round((vw - expW) / 2),
            top: Math.round((vh - expH) / 2),
            width: expW,
            height: expH
        }, vw, vh);
        isCoddyAiExpanded = true;
        applyCoddyAiRect(widget, expandedRect);
    } else {
        isCoddyAiExpanded = false;
        const restoreTarget = coddyAiRestoreRect || getDefaultCoddyAiRect(vw, vh);
        applyCoddyAiRect(widget, clampCoddyAiRect(restoreTarget, vw, vh));
    }

    updateCoddyAiExpandBtn();
    saveCoddyAiLayout(widget);
}

function initDraggableCoddyAi() {
    const widget = document.getElementById("coddy-ai-widget");
    const handle = document.getElementById("coddy-ai-header");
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
        document.body.classList.add("coddy-ai-interacting");
    }

    function finishInteraction() {
        if (!isDragging && !isResizing) return;
        isDragging = false;
        isResizing = false;
        resizeDir = "";
        startRect = null;
        handle.style.cursor = "move";
        document.body.classList.remove("coddy-ai-interacting");
        saveCoddyAiLayout(widget);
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
            const maxLeft = Math.max(8, window.innerWidth - widget.offsetWidth - 8);
            const maxTop = Math.max(8, window.innerHeight - widget.offsetHeight - 8);
            const newLeft = Math.max(8, Math.min(startRect.left + dx, maxLeft));
            const newTop = Math.max(8, Math.min(startRect.top + dy, maxTop));
            widget.style.left = `${Math.round(newLeft)}px`;
            widget.style.top = `${Math.round(newTop)}px`;
            return;
        }

        if (isResizing && startRect) {
            const dx = clientX - startX;
            const dy = clientY - startY;
            const nextRect = computeCoddyAiResizedRect(startRect, resizeDir, dx, dy);
            applyCoddyAiRect(widget, nextRect);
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
        toggleExpandCoddyAiWidget();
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
            if (isCoddyAiMinimized) return;
            isResizing = true;
            resizeDir = grip.dataset.resize || "se";
            startX = clientX;
            startY = clientY;
            startRect = readWidgetRect(widget);
            if (isCoddyAiExpanded) {
                isCoddyAiExpanded = false;
                updateCoddyAiExpandBtn();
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
        const clamped = clampCoddyAiRect(readWidgetRect(widget));
        applyCoddyAiRect(widget, clamped);
    });
}

let coddyConversationHistory = [];
let lessonHintAskCounts = {};
let pendingCoddyAiMode = null;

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

function resolveCoddyAiMode(query = "", explicitMode = null) {
    if (
        explicitMode === "lesson_socratic" ||
        explicitMode === "mentor_clone" ||
        explicitMode === "project_copilot" ||
        explicitMode === "general_assistant"
    ) {
        return explicitMode;
    }
    if (pendingCoddyAiMode) {
        const chosen = pendingCoddyAiMode;
        pendingCoddyAiMode = null;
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
    const input = document.getElementById("coddy-ai-input");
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
    submitCoddyAiMessage(explicitMode);
}

function buildEsmaAiContext(mode = null) {
    const activeView = (typeof currentActiveView !== 'undefined' && currentActiveView) ? currentActiveView : 'map';
    const effectiveMode = mode || resolveCoddyAiMode("", null);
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

function submitCoddyAiMessage(explicitMode = null) {
    const input = document.getElementById("coddy-ai-input");
    const stream = document.getElementById("coddy-ai-chat-stream");
    if (!input || !stream) return;

    const query = input.value.trim();
    if (!query) return;

    const mode = resolveCoddyAiMode(query, explicitMode);
    const persona = syncAiWidgetIdentity(mode);
    const context = buildEsmaAiContext(mode);
    const lessonKey = getLessonHintKey(context.lang_key, context.lesson_id);
    const hintTier = (mode === "lesson_socratic")
        ? computeLessonHintTier(context.lang_key, context.lesson_id, true)
        : null;

    const scopedHistory = coddyConversationHistory
        .filter(item => item.mode === mode && (mode !== "lesson_socratic" || item.lesson_key === lessonKey))
        .slice(-10)
        .map(item => ({ role: item.role, content: item.content }));

    coddyConversationHistory.push({
        role: "user",
        content: query,
        mode,
        lesson_key: lessonKey,
        timestamp: new Date().toISOString()
    });
    if (coddyConversationHistory.length > 24) {
        coddyConversationHistory = coddyConversationHistory.slice(-24);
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
        coddyConversationHistory.push({
            role: "assistant",
            content: plainAssistantText,
            mode,
            lesson_key: lessonKey,
            timestamp: new Date().toISOString()
        });
        if (coddyConversationHistory.length > 24) {
            coddyConversationHistory = coddyConversationHistory.slice(-24);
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

async function queryEsmaAiModel(query, context = {}, options = {}) {
    if (!ESMA_AI_ENDPOINT) return null;
    const mode = options.mode || resolveCoddyAiMode(query);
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
    } else if (modal.id === "coddy-modal" && typeof closeCoddyModal === "function") {
        closeCoddyModal();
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
        if (e.target && e.target.classList && e.target.classList.contains("coddy-ide-dialog-overlay")) {
            if (e.type === "contextmenu" || e.button === 2) {
                e.preventDefault();
            }
            closeCoddyDialog();
            return;
        }

        // 1. Herhangi bir modal overlay arka planına (kartın dışındaki boşluğa) sol veya sağ tıklandıysa kapat
        if (e.target && e.target.classList && e.target.classList.contains("coddy-modal-overlay")) {
            if (e.target.id === "force-password-change-modal") return;
            if (e.type === "contextmenu" || e.button === 2) {
                e.preventDefault();
            }
            closeModalOverlayElement(e.target);
            return;
        }

        // 2. Taşınabilir COD+ AI penceresi açıksa ve dışına (sol veya sağ) tıklandıysa kapat
        const aiWidget = document.getElementById("coddy-ai-widget");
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
                "button, a, input, textarea, select, iframe, pre, code, .project-card, .task-card, .pdf-reader-box, .ide-editor-panel, .ide-output-panel, .ide-lesson-panel, .sidebar, #coddy-ai-widget, .coddy-modal-card, .leaderboard-modal-box, .coddy-ide-dialog-box, .coddy-ide-dialog-overlay"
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
            const ideDialog = document.getElementById("coddy-ide-dialog");
            if (ideDialog && !ideDialog.classList.contains("hidden")) {
                closeCoddyDialog();
                return;
            }
            const openModals = document.querySelectorAll(".coddy-modal-overlay");
            openModals.forEach(modal => {
                const isVisible = !modal.classList.contains("hidden") && modal.style.display !== "none";
                if (isVisible) {
                    closeModalOverlayElement(modal);
                }
            });
            const aiWidget = document.getElementById("coddy-ai-widget");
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

const coddyDialogQueue = [];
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

function renderCoddyDialogNow(config) {
    const overlay = document.getElementById("coddy-ide-dialog");
    const box = document.getElementById("coddy-ide-dialog-box");
    const sourceEl = document.getElementById("coddy-dialog-source");
    const iconEl = document.getElementById("coddy-dialog-icon");
    const titleEl = document.getElementById("coddy-dialog-title");
    const bodyEl = document.getElementById("coddy-dialog-body");
    const metaEl = document.getElementById("coddy-dialog-meta");
    const aiBtn = document.getElementById("coddy-dialog-ai-btn");
    const okBtn = document.getElementById("coddy-dialog-ok-btn");

    if (!overlay || !box || !titleEl || !bodyEl) return false;

    const kind = config.kind || "info";
    box.className = `coddy-ide-dialog-box kind-${kind}`;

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
        html += `<div class="coddy-dialog-detail ${accentClass}">${formatIdeDialogText(config.errorDetail)}</div>`;
    }
    if (config.body) {
        const paragraphs = String(config.body).split(/\r?\n/).filter(Boolean);
        html += paragraphs.map(p => `<p class="coddy-dialog-text">${formatIdeDialogText(p)}</p>`).join("");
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

function showCoddyDialog(rawMessage, options = null) {
    const overlay = document.getElementById("coddy-ide-dialog");
    const box = document.getElementById("coddy-ide-dialog-box");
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
        coddyDialogQueue.push(config);
        return;
    }

    renderCoddyDialogNow(config);
}

function closeCoddyDialog(skipOnClose = false) {
    const overlay = document.getElementById("coddy-ide-dialog");
    if (overlay) overlay.classList.add("hidden");

    const cb = activeDialogOnClose;
    activeDialogOnClose = null;
    activeDialogAiPrompt = null;

    if (!skipOnClose && typeof cb === "function") {
        try { cb(); } catch (e) {}
    }

    if (coddyDialogQueue.length > 0 && (!overlay || overlay.classList.contains("hidden"))) {
        const nextCfg = coddyDialogQueue.shift();
        renderCoddyDialogNow(nextCfg);
    }
}

function triggerCoddyDialogAiHint() {
    const promptToAsk = activeDialogAiPrompt;
    closeCoddyDialog(true);
    if (!promptToAsk) return;

    const widget = document.getElementById("coddy-ai-widget");
    if (widget && widget.classList.contains("hidden")) {
        toggleCoddyAiWidget();
    }
    if (typeof isCoddyAiMinimized !== "undefined" && isCoddyAiMinimized) {
        minimizeCoddyAiWidget();
    }
    const input = document.getElementById("coddy-ai-input");
    if (input) {
        input.value = promptToAsk;
        submitCoddyAiMessage("lesson_socratic");
    }
}

if (typeof window !== "undefined") {
    window.alert = function(msg) {
        showCoddyDialog(msg);
    };
}

// Sayfa ilk yüklendiğinde profili, arkadaşları ve araçları hazırla
document.addEventListener("DOMContentLoaded", () => {
    initGlobalStarrySky();
    setupModalOutsideClickAndEsc();
    closePdfReader();
    initUserProfile();
    applyCoddyTheme();
    startHeartRegenTicker();
    applyRoleUI(userProfile.role || 'ogrenci');
    updateFriendsBadge();
    renderProjectInvites();
    initDraggableCoddyAi();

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