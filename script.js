document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('generator-form');
    const formSection = document.getElementById('form-section');
    const loader = document.getElementById('loader');
    const resultsSection = document.getElementById('results-section');
    const resetBtn = document.getElementById('reset-btn');

    const resCalories = document.getElementById('result-calories');
    const resMacro = document.getElementById('result-macro');
    const bmiResult = document.getElementById('bmi-result');
    const caloriesLeft = document.getElementById('calories-left');
    const caloriesProgress = document.getElementById('calories-progress');
    const dietContent = document.getElementById('diet-content');
    const workoutContent = document.getElementById('workout-content');
    
    const customFoodForm = document.getElementById('custom-food-form');
    const customFoodList = document.getElementById('custom-food-list');
    
    const customActivityForm = document.getElementById('custom-activity-form');
    const customActivityList = document.getElementById('custom-activity-list');
    
    const stepsInput = document.getElementById('steps-input');
    const stepsDisplay = document.getElementById('steps-display');
    const waterTracker = document.getElementById('water-tracker');

    let appState = {
        planGenerated: false,
        date: new Date().toDateString(),
        targetCalories: 0,
        macros: { protein: 0, carbs: 0, fat: 0 },
        bmi: 0,
        bmiCategory: '',
        dietItems: [],
        workoutItems: [],
        customFoods: [],
        customActivities: [],
        steps: 0,
        water: 0
    };

    function saveState() {
        localStorage.setItem('fitPlanState', JSON.stringify(appState));
    }

    function loadState() {
        const saved = localStorage.getItem('fitPlanState');
        if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed.date === new Date().toDateString() && parsed.planGenerated) {
                appState = parsed;
                renderApp();
                formSection.classList.add('hidden');
                resultsSection.classList.remove('hidden');
                return true;
            } else {
                localStorage.removeItem('fitPlanState');
            }
        }
        return false;
    }

    const dietDB = {
        standard: {
            breakfast: [
                { title: "Jajecznica na maśle z warzywami", desc: "3 jaja, łyżeczka masła, pomidor, szczypiorek. 2 kromki chleba żytniego." },
                { title: "Owsianka z owocami i orzechami", desc: "60g płatków, 200ml mleka, garść malin/jagód, 15g masła orzechowego." },
                { title: "Kanapki z szynką", desc: "3 kromki chleba pełnoziarnistego, 6 plastrów szynki, sałata, papryka, jajko." }
            ],
            lunch: [
                { title: "Kurczak z ryżem i brokułami", desc: "150g piersi z kurczaka, 60g ryżu, 200g brokułów gotowanych na parze, łyżka oliwy." },
                { title: "Wołowina z kaszą gryczaną", desc: "150g chudej mielonej wołowiny, 50g kaszy gryczanej, ogórek kiszony." },
                { title: "Pieczony łosoś z ziemniakami", desc: "120g filetu z łososia, 200g pieczonych ziemniaków, surówka z kapusty." }
            ],
            dinner: [
                { title: "Twaróg chudy z rzodkiewką", desc: "150g twarogu, 2 łyżki jogurtu naturalnego, rzodkiewka. 1 kromka chleba." },
                { title: "Sałatka z tuńczykiem", desc: "Puszka tuńczyka, mix sałat, pomidorki koktajlowe, oliwki, oliwa." },
                { title: "Wrap z kurczakiem", desc: "Tortilla, 100g smażonego kurczaka, warzywa, sos czosnkowy." }
            ]
        },
        vegetarian: {
            breakfast: [
                { title: "Tofucznica z pomidorami", desc: "180g tofu, pomidor, cebula, kurkuma, 2 kromki żytniego pieczywa." },
                { title: "Pancakes bananowe", desc: "Banan, jajko, mąka owsiana (50g), odrobina mleka." },
                { title: "Skyr z domową granolą", desc: "150g Skyr, 40g granoli, borówki." }
            ],
            lunch: [
                { title: "Curry z ciecierzycą", desc: "120g ciecierzycy, mleczko kokosowe, passata, podane z 50g ryżu." },
                { title: "Makaron z mozzarellą", desc: "70g makaronu, sos pomidorowy z czosnkiem, 60g mozzarelli." },
                { title: "Kotleciki sojowe z kaszą", desc: "50g kostki sojowej, 60g kaszy bulgur, fasolka szparagowa." }
            ],
            dinner: [
                { title: "Sałatka z serem feta", desc: "60g sera feta, pomidor, ogórek, oliwki, cebula, sos winegret." },
                { title: "Kanapki z awokado i jajkiem", desc: "2 kromki pumpernikla, 1/2 awokado, 1 jajko w koszulce." },
                { title: "Zupa krem z dyni", desc: "Miska zupy, 15g prażonych pestek dyni, grzanki." }
            ]
        },
        vegan: {
            breakfast: [
                { title: "Owsianka na napoju owsianym", desc: "60g płatków, napój owsiany, orzechy, banan." },
                { title: "Tofucznica z warzywami", desc: "180g tofu, pomidory, szpinak, szczypior, czarna sól." },
                { title: "Smoothie bowl", desc: "Odżywka wegańska, mrożone jagody, napój migdałowy." }
            ],
            lunch: [
                { title: "Tempeh z ryżem", desc: "100g tempeh marynowanego, warzywa z patelni, 60g ryżu." },
                { title: "Wegański makaron bolognese", desc: "Granulat sojowy (50g) w sosie pomidorowym, 70g makaronu." },
                { title: "Aloo Gobi z soczewicą", desc: "Curry z kalafiora i ziemniaków, 80g czerwonej soczewicy." }
            ],
            dinner: [
                { title: "Sałatka z wędzanym tofu", desc: "100g tofu wędzonego, mix sałat, pomidor, ogórek, pestki słonecznika." },
                { title: "Kanapki z hummusem", desc: "3 kromki pieczywa żytniego, 60g hummusu, papryka i ogórek." },
                { title: "Krem z pomidorów", desc: "Zupa na bazie passaty z bazylią, grzanki." }
            ]
        }
    };

    const workoutDB = {
        beginner: [
            { title: "Rozgrzewka", desc: "5-10 minut pajacyki i krążenia ramion." },
            { title: "Przysiady", desc: "3 serie x 12 powtórzeń." },
            { title: "Pompki na kolanach", desc: "3 serie x 10 powtórzeń." },
            { title: "Plank (Deska)", desc: "3 serie. Wytrzymaj 30-45 sekund." },
            { title: "Rozciąganie", desc: "Skłony, rozciąganie klatki piersiowej." }
        ],
        intermediate: [
            { title: "Rozgrzewka dynamiczna", desc: "Wykroki, wymachy nóg (5 min)." },
            { title: "Przysiady ze sztangą/hantlami", desc: "4 serie x 10 powtórzeń." },
            { title: "Wyciskanie na ławce (lub pompki klasyczne)", desc: "4 serie x 8 powtórzeń." },
            { title: "Wiosłowanie w opadzie tułowia", desc: "4 serie x 10 powtórzeń." },
            { title: "Wyciskanie żołnierskie", desc: "3 serie x 10 powtórzeń." }
        ],
        advanced: [
            { title: "Martwy Ciąg", desc: "4 serie x 5 powtórzeń." },
            { title: "Wyciskanie hantli na ławce skośnej", desc: "4 serie x 8-10 powtórzeń." },
            { title: "Podciąganie na drążku z obciążeniem", desc: "4 serie x 8 powtórzeń." },
            { title: "Przysiady bułgarskie z hantlami", desc: "3 serie x 10 powtórzeń na nogę." },
            { title: "Allahy (Brzuch na wyciągu)", desc: "4 serie x 15 powtórzeń." }
        ]
    };

    function getRandomItem(array) {
        return array[Math.floor(Math.random() * array.length)];
    }

    function calculateBMI(weight, height) {
        const hMeters = height / 100;
        const bmi = weight / (hMeters * hMeters);
        let category = '';
        
        if (bmi < 18.5) category = 'Niedowaga';
        else if (bmi < 25) category = 'W normie';
        else if (bmi < 30) category = 'Nadwaga';
        else category = 'Otyłość';

        return { value: bmi.toFixed(1), category };
    }

    function renderApp() {
        resCalories.textContent = appState.targetCalories;
        resMacro.innerHTML = `Białko: ${appState.macros.protein}g | Węgle: ${appState.macros.carbs}g | Tłuszcz: ${appState.macros.fat}g`;
        bmiResult.textContent = `BMI: ${appState.bmi} (${appState.bmiCategory})`;

        let eaten = 0;
        appState.dietItems.forEach(item => { if(item.checked) eaten += item.calories; });
        appState.customFoods.forEach(food => { eaten += food.calories; });
        
        let burned = 0;
        appState.customActivities.forEach(act => { burned += act.calories; });

        const left = appState.targetCalories - eaten + burned;
        
        caloriesLeft.textContent = left;
        caloriesProgress.max = appState.targetCalories + burned;
        caloriesProgress.value = eaten;
        
        if (left < 0) {
            caloriesLeft.style.color = '#ff0a54';
        } else {
            caloriesLeft.style.color = 'inherit';
        }

        dietContent.innerHTML = '';
        appState.dietItems.forEach(item => {
            const div = document.createElement('div');
            div.className = `item-box ${item.checked ? 'completed' : ''}`;
            div.innerHTML = `
                <input type="checkbox" class="custom-checkbox" data-id="${item.id}" ${item.checked ? 'checked' : ''}>
                <div class="item-details">
                    <div class="item-title">
                        <span>${item.title}</span>
                        <span class="item-meta">~${item.calories} kcal</span>
                    </div>
                    <div class="item-desc">${item.desc}</div>
                </div>
            `;
            div.querySelector('input').addEventListener('change', (e) => {
                item.checked = e.target.checked;
                saveState();
                renderApp();
            });
            dietContent.appendChild(div);
        });

        workoutContent.innerHTML = '';
        appState.workoutItems.forEach(item => {
            const div = document.createElement('div');
            div.className = `item-box ${item.checked ? 'completed' : ''}`;
            div.innerHTML = `
                <input type="checkbox" class="custom-checkbox" data-id="${item.id}" ${item.checked ? 'checked' : ''}>
                <div class="item-details">
                    <div class="item-title">
                        <span>${item.title}</span>
                    </div>
                    <div class="item-desc">${item.desc}</div>
                </div>
            `;
            div.querySelector('input').addEventListener('change', (e) => {
                item.checked = e.target.checked;
                saveState();
                renderApp();
            });
            workoutContent.appendChild(div);
        });

        customFoodList.innerHTML = '';
        appState.customFoods.forEach(food => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${food.name}</span> <span>${food.calories} kcal <button class="delete-btn" data-id="${food.id}">X</button></span>`;
            li.querySelector('.delete-btn').addEventListener('click', () => {
                appState.customFoods = appState.customFoods.filter(f => f.id !== food.id);
                saveState();
                renderApp();
            });
            customFoodList.appendChild(li);
        });

        customActivityList.innerHTML = '';
        appState.customActivities.forEach(act => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${act.name}</span> <span>-${act.calories} kcal <button class="delete-btn" data-id="${act.id}">X</button></span>`;
            li.querySelector('.delete-btn').addEventListener('click', () => {
                appState.customActivities = appState.customActivities.filter(a => a.id !== act.id);
                saveState();
                renderApp();
            });
            customActivityList.appendChild(li);
        });

        stepsInput.value = appState.steps;
        stepsDisplay.textContent = appState.steps;

        waterTracker.innerHTML = '';
        for (let i = 1; i <= 8; i++) {
            const glass = document.createElement('div');
            glass.className = `glass ${i <= appState.water ? 'full' : ''}`;
            glass.addEventListener('click', () => {
                if (appState.water === i) {
                    appState.water = i - 1;
                } else {
                    appState.water = i;
                }
                saveState();
                renderApp();
            });
            waterTracker.appendChild(glass);
        }
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const gender = document.getElementById('gender').value;
        const age = parseInt(document.getElementById('age').value);
        const weight = parseFloat(document.getElementById('weight').value);
        const height = parseInt(document.getElementById('height').value);
        const goal = document.getElementById('goal').value;
        const diet = document.getElementById('diet').value;
        const exp = document.getElementById('experience').value;

        let bmr = (10 * weight) + (6.25 * height) - (5 * age);
        bmr = gender === 'male' ? (bmr + 5) : (bmr - 161);

        let pal = 1.2; 
        if (exp === 'beginner') pal = 1.35;
        if (exp === 'intermediate') pal = 1.55;
        if (exp === 'advanced') pal = 1.7;

        let tdee = bmr * pal;
        let targetCals = tdee;
        if (goal === 'lose') targetCals -= 400;
        if (goal === 'gain') targetCals += 400;

        targetCals = Math.round(targetCals);

        const protein = Math.round(weight * 2.1);
        const fat = Math.round((targetCals * 0.28) / 9);
        const carbs = Math.round((targetCals - (protein * 4) - (fat * 9)) / 4);

        const bmiData = calculateBMI(weight, height);

        const bFast = getRandomItem(dietDB[diet].breakfast);
        const lunch = getRandomItem(dietDB[diet].lunch);
        const dinner = getRandomItem(dietDB[diet].dinner);

        const bCals = Math.round(targetCals * 0.25);
        const lCals = Math.round(targetCals * 0.40);
        const dCals = Math.round(targetCals * 0.35);

        const workoutPlan = workoutDB[exp];

        appState = {
            planGenerated: true,
            date: new Date().toDateString(),
            targetCalories: targetCals,
            macros: { protein, carbs, fat },
            bmi: bmiData.value,
            bmiCategory: bmiData.category,
            dietItems: [
                { id: 'd1', title: "☀️ Śniadanie: " + bFast.title, desc: bFast.desc, calories: bCals, checked: false },
                { id: 'd2', title: "🍱 Obiad: " + lunch.title, desc: lunch.desc, calories: lCals, checked: false },
                { id: 'd3', title: "🌙 Kolacja: " + dinner.title, desc: dinner.desc, calories: dCals, checked: false }
            ],
            workoutItems: workoutPlan.map((w, i) => ({
                id: `w${i}`, title: w.title, desc: w.desc, checked: false
            })),
            customFoods: [],
            customActivities: [],
            steps: 0,
            water: 0
        };

        saveState();

        formSection.classList.add('hidden');
        loader.classList.remove('hidden');

        setTimeout(() => {
            loader.classList.add('hidden');
            renderApp();
            resultsSection.classList.remove('hidden');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 1500);
    });

    
    customFoodForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('food-name').value;
        const cals = parseInt(document.getElementById('food-cals').value);
        appState.customFoods.push({ id: Date.now().toString(), name, calories: cals });
        saveState();
        renderApp();
        customFoodForm.reset();
    });

    customActivityForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('activity-name').value;
        const cals = parseInt(document.getElementById('activity-cals').value);
        appState.customActivities.push({ id: Date.now().toString(), name, calories: cals });
        saveState();
        renderApp();
        customActivityForm.reset();
    });

    stepsInput.addEventListener('input', (e) => {
        appState.steps = parseInt(e.target.value);
        stepsDisplay.textContent = appState.steps;
    });

    stepsInput.addEventListener('change', () => {
        saveState();
    });

    resetBtn.addEventListener('click', () => {
        if(confirm("Czy na pewno chcesz usunąć dzisiejsze postępy i rozpocząć od nowa?")) {
            localStorage.removeItem('fitPlanState');
            location.reload();
        }
    });

    if (!loadState()) {
    }
});
