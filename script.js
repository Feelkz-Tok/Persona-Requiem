document.addEventListener('DOMContentLoaded', () => {
    
    // --- DADOS DAS REGRAS (DATA) ---
    const grimoireRules = {
        'trazido': {
            name: "Grimório Trazido",
            adv: "+2 em testes de conjuração envolvendo ataques diretos.",
            dis: "Se destruído, não pode conjurar até reparar (1d6/2 dias).",
            sup: "+3 em testes contra Conjuradores com Grimórios Construídos."
        },
        'construido': {
            name: "Grimório Construído",
            adv: "+2 em testes de conjuração envolvendo proteções ou fortalecimento.",
            dis: "Falhas críticas em conjuração sofrem 2 pontos de estresse adicional.",
            sup: "+3 em testes contra Conjuradores com Grimórios Internos."
        },
        'interno': {
            name: "Grimório Interno",
            adv: "+2 em testes de conjuração envolvendo efeitos instantâneos.",
            dis: "Ao sofrer mais de 2 ferimentos, precisa de teste de Mente para conjurar. Falha = +1 Estresse.",
            sup: "+3 em testes contra Conjuradores com Grimórios Trazidos."
        }
    };

    const theoreticalSkills = {
        'mundano': { name: "Conhecimento do Mundano", desc: "+1 em testes de conhecimento sobre o Mundano." },
        'agilidade': { name: "Agilidade Mental", desc: "Pode realizar duas Reações (2ª custa 3 Estresse)." },
        'culinaria': { name: "Culinária", desc: "Comida recupera +1 ferimento no descanso." },
        'religiao': { name: "Conhecimento de Religião", desc: "+2 em testes de religião." },
        'instinto': { name: "Instinto de Sobrevivência", desc: "+1 em testes de sobrevivência." },
        'outrolado': { name: "Conhecimento do Outro Lado", desc: "+1 em testes sobre o Outro Lado." },
        'historia': { name: "Conhecimento de História", desc: "+2 em testes relacionados à História." },
        'herbologia': { name: "Conhecimento de Herbologia", desc: "+2 em testes envolvendo Herbologia." },
        'sinais': { name: "Reconhecer Sinais", desc: "Sente Portais em cidades familiares; busca de 10min." },
        'bestiario': { name: "Conhecimento de Bestiário", desc: "+2 em testes para identificar criaturas." }
    };

    const practicalSkills = {
        'limites': { name: "Exceder Limites", desc: "1x/dia, conjura 1 categoria acima (+2 Estresse)." },
        'diplomacia': { name: "Diplomacia", desc: "+2 em testes para negociar ou persuadir." },
        'laminas': { name: "Armas de Lâmina", desc: "+2 em testes com armas de lâmina." },
        'sobrevivencia': { name: "Sobrevivência", desc: "+2 em testes em ambientes inóspitos." },
        'pronto': { name: "Pronto para Ação", desc: "+2 em rolagens de Iniciativa." },
        'farma': { name: "Conhecimento Farmacêutico", desc: "+2 para criar/usar poções." },
        'combate': { name: "Instinto de Combate", desc: "1º turno de combate ganha 1 dado adicional." },
        'silencioso': { name: "Soletrar Silencioso", desc: "Conjura sussurrando (+1 Estresse ao conjurar)." },
        'percepcao': { name: "Percepção", desc: "+2 para notar detalhes ou pistas." },
        'aparar': { name: "Aparar", desc: "Dificuldade para te acertar aumenta em 1." },
        'ladinagem': { name: "Ladinagem", desc: "+2 em furtividade, roubo ou trancar." },
        'letal': { name: "Precisão Letal", desc: "+2 em testes de ataque à distância." },
        'resiliencia': { name: "Resiliência", desc: "+1 no seu Limite de Estresse." }, // Modificador de Atributo!
        'escalada': { name: "Escalada", desc: "+2 em testes físicos de escalada/acrobacia." }
    };

    // --- 1. POPULAR SELECTS ---
    function populateSelects(selectElements, dataObj) {
        selectElements.forEach(sel => {
            // Limpar
            sel.innerHTML = '<option value="">Selecione...</option>';
            // Preencher
            for (const [key, val] of Object.entries(dataObj)) {
                const opt = document.createElement('option');
                opt.value = key;
                opt.textContent = val.name;
                sel.appendChild(opt);
            }
        });
    }

    const theoSelects = document.querySelectorAll('.skill-select.theoretical');
    const pracSelects = document.querySelectorAll('.skill-select.practical');

    populateSelects(theoSelects, theoreticalSkills);
    populateSelects(pracSelects, practicalSkills);


    // --- 2. NAVEGAÇÃO ---
    const navBtns = document.querySelectorAll('.nav-btn:not(.action-btn)');
    const sections = document.querySelectorAll('.tab-content');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navBtns.forEach(b => b.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.getAttribute('data-target')).classList.add('active');
        });
    });

    // --- 3. CÁLCULOS & LOGICA ---
    const bodyIn = document.getElementById('attr-body');
    const mindIn = document.getElementById('attr-mind');
    const soulIn = document.getElementById('attr-soul');
    
    // Listeners para atualizar stats
    [bodyIn, mindIn, soulIn, ...pracSelects].forEach(el => {
        el.addEventListener('input', calculateStats);
    });

    function calculateStats() {
        const b = parseInt(bodyIn.value) || 1;
        const m = parseInt(mindIn.value) || 1;
        const s = parseInt(soulIn.value) || 1;

        // Displays dos sliders
        document.getElementById('val-body').textContent = b;
        document.getElementById('val-mind').textContent = m;
        document.getElementById('val-soul').textContent = s;

        // 1. PV = 4 + floor(Corpo / 2)
        const pv = 4 + Math.floor(b / 2);
        document.getElementById('res-pv').textContent = pv;

        // 2. Magia = 1 + floor(Mente / 2)
        const magicLvl = 1 + Math.floor(m / 2);
        document.getElementById('res-magic-lvl').textContent = magicLvl;

        // 3. Estresse = 4 + Alma + (Resiliencia ? 1 : 0)
        let stress = 4 + s;
        
        // Checar bônus de Resiliência
        let hasResilience = false;
        pracSelects.forEach(sel => {
            if(sel.value === 'resiliencia') hasResilience = true;
        });
        if(hasResilience) stress += 1;

        document.getElementById('res-stress').textContent = stress;
    }

    // --- 4. EXIBIÇÃO DE DESCRIÇÕES ---
    
    // Perícias
    function updateSkillDesc(selects, dataObj, outputId) {
        const output = document.getElementById(outputId);
        let text = "";
        selects.forEach(sel => {
            const key = sel.value;
            if(key && dataObj[key]) {
                text += `<strong>${dataObj[key].name}:</strong> ${dataObj[key].desc}<br>`;
            }
        });
        output.innerHTML = text || "Selecione uma perícia para ver o efeito.";
    }

    theoSelects.forEach(s => s.addEventListener('change', () => updateSkillDesc(theoSelects, theoreticalSkills, 'desc-theo')));
    pracSelects.forEach(s => s.addEventListener('change', () => updateSkillDesc(pracSelects, practicalSkills, 'desc-prac')));

    // Grimório
    const grimoireSelect = document.getElementById('grimoire-type');
    const grimoireDetails = document.getElementById('grimoire-details');

    grimoireSelect.addEventListener('change', () => {
        const key = grimoireSelect.value;
        if(key && grimoireRules[key]) {
            const r = grimoireRules[key];
            grimoireDetails.innerHTML = `
                <h4>${r.name}</h4>
                <p><strong>Vantagem:</strong> ${r.adv}</p>
                <p><strong>Desvantagem:</strong> ${r.dis}</p>
                <p><strong>Supressão:</strong> ${r.sup}</p>
            `;
            grimoireDetails.classList.remove('hidden');
        } else {
            grimoireDetails.classList.add('hidden');
        }
    });

    // --- 5. SAVE & LOAD ---
    // (Lógica simplificada para focar nas mudanças, reutiliza estrutura anterior)
    const saveBtn = document.getElementById('save-btn');
    
    saveBtn.addEventListener('click', () => {
        const data = {
            basics: {
                name: document.getElementById('char-name').value,
                concept: document.getElementById('char-concept').value,
                race: document.getElementById('char-race').value,
                origins: [document.getElementById('char-origin-1').value, document.getElementById('char-origin-2').value]
            },
            attrs: { b: bodyIn.value, m: mindIn.value, s: soulIn.value },
            skills: {
                t: Array.from(theoSelects).map(s => s.value),
                p: Array.from(pracSelects).map(s => s.value)
            },
            grimoire: { type: grimoireSelect.value },
            persona: {
                name: document.getElementById('persona-name').value,
                arcana: document.getElementById('persona-arcana').value,
                stage: document.getElementById('persona-stage').value,
                ability: document.getElementById('persona-ability').value
            }
        };
        localStorage.setItem('etmosV2Data', JSON.stringify(data));
        alert('Salvo!');
    });

    // Load simples
    const saved = localStorage.getItem('etmosV2Data');
    if(saved) {
        const d = JSON.parse(saved);
        document.getElementById('char-name').value = d.basics.name;
        document.getElementById('char-concept').value = d.basics.concept;
        document.getElementById('char-race').value = d.basics.race;
        document.getElementById('char-origin-1').value = d.basics.origins[0];
        document.getElementById('char-origin-2').value = d.basics.origins[1];

        bodyIn.value = d.attrs.b;
        mindIn.value = d.attrs.m;
        soulIn.value = d.attrs.s;

        // Set selects
        if(d.skills) {
            theoSelects.forEach((s, i) => s.value = d.skills.t[i] || "");
            pracSelects.forEach((s, i) => s.value = d.skills.p[i] || "");
        }
        if(d.grimoire) grimoireSelect.value = d.grimoire.type;
        
        if(d.persona) {
            document.getElementById('persona-name').value = d.persona.name;
            document.getElementById('persona-arcana').value = d.persona.arcana;
            document.getElementById('persona-stage').value = d.persona.stage;
            document.getElementById('persona-ability').value = d.persona.ability;
        }

        // Trigger updates visual
        calculateStats();
        grimoireSelect.dispatchEvent(new Event('change'));
        theoSelects[0].dispatchEvent(new Event('change'));
        pracSelects[0].dispatchEvent(new Event('change'));
    } else {
        calculateStats();
    }
    
    // Export (Simplificado para o exemplo)
    document.getElementById('export-btn').addEventListener('click', window.print);
});