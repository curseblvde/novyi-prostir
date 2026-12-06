// ==========================================================================
// ЛАБОРАТОРНА РОБОТА №11: ІНТЕРАКТИВНИЙ КАЛЬКУЛЯТОР БЮДЖЕТУ (Defensive JS)
// ==========================================================================

(() => {
    'use strict';

    const AREA_MIN = 20;
    const AREA_MAX = 1000;
    const SUPERVISION_FEE = 600;
    const VIZ3D_RATE_PER_SQM = 10;

    const DEFAULT_OBJECT_TYPE = 'apartment';
    const DEFAULT_PACKAGE = 'design';

    const OBJECT_COEFS = Object.freeze({
        apartment: 1.0,
        house: 1.15,
        commercial: 1.25
    });

    const OBJECT_LABELS = Object.freeze({
        apartment: 'Квартира',
        house: 'Приватний будинок',
        commercial: 'Комерційний простір / офіс'
    });

    const PACKAGE_RATES = Object.freeze({
        planning: 25,
        design: 55,
        turnkey: 95
    });

    const PACKAGE_LABELS = Object.freeze({
        planning: 'Планувальне рішення',
        design: 'Повний дизайн-проєкт',
        turnkey: 'Реалізація «під ключ»'
    });

    const TIMELINE_BASE_WEEKS = Object.freeze({
        planning: 2,
        design: 5,
        turnkey: 12
    });

    const OBJECT_TIMELINE_BONUS = Object.freeze({
        apartment: 0,
        house: 1,
        commercial: 1
    });

    /**
     * Форматує суму в USD з пробілом як розділювачем тисяч (наприклад, "$6 125").
     */
    function formatUSD(amount) {
        return '$' + Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }

    /**
     * Валідація площі об'єкта (Рівень 2: JS-гварди проти порожнього вводу,
     * букв, експоненти, NaN/Infinity, <= 0, дробових значень та виходу за діапазон).
     */
    function validateArea(rawValue, isBadInput) {
        if (isBadInput === true) {
            return {
                valid: false,
                value: null,
                error: 'Введіть коректне ціле число від 20 до 1000.'
            };
        }

        const raw = String(rawValue ?? '').trim();

        if (raw === '') {
            return {
                valid: false,
                value: null,
                error: "Введіть площу об'єкта від 20 до 1000 м²."
            };
        }

        if (!/^-?\d+([.,]\d+)?$/.test(raw)) {
            return {
                valid: false,
                value: null,
                error: 'Введіть коректне ціле число від 20 до 1000.'
            };
        }

        const num = Number(raw.replace(',', '.'));

        if (Number.isNaN(num) || !Number.isFinite(num)) {
            return {
                valid: false,
                value: null,
                error: 'Введіть коректне ціле число від 20 до 1000.'
            };
        }

        if (num <= 0) {
            return {
                valid: false,
                value: null,
                error: 'Площа має бути додатним числом (мінімум 20 м²).'
            };
        }

        if (raw.includes('.') || raw.includes(',') || !Number.isInteger(num)) {
            return {
                valid: false,
                value: null,
                error: 'Введіть ціле значення площі без дробової частини.'
            };
        }

        if (num < AREA_MIN || num > AREA_MAX) {
            return {
                valid: false,
                value: null,
                error: 'Допустимий діапазон площі — від 20 до 1000 м².'
            };
        }

        return {
            valid: true,
            value: num,
            error: ''
        };
    }

    /**
     * Безпечне зчитування типу об'єкта через білий список OBJECT_COEFS.
     */
    function getSafeObjectType(selectEl) {
        if (!selectEl) return DEFAULT_OBJECT_TYPE;
        const candidate = String(selectEl.value ?? '');
        return Object.hasOwn(OBJECT_COEFS, candidate) ? candidate : DEFAULT_OBJECT_TYPE;
    }

    /**
     * Безпечне зчитування пакету послуг через білий список PACKAGE_RATES.
     */
    function getSafePackage(radios) {
        const checked = Array.from(radios).find((radio) => radio.checked);
        if (!checked) return DEFAULT_PACKAGE;
        const candidate = String(checked.value ?? '');
        return Object.hasOwn(PACKAGE_RATES, candidate) ? candidate : DEFAULT_PACKAGE;
    }

    /**
     * Обчислює орієнтовний термін реалізації проєкту в тижнях.
     */
    function calculateTimeline(area, objectType, packageKey) {
        const areaBonus = packageKey === 'turnkey'
            ? Math.floor(area / 80)
            : Math.floor(area / 120);
        const minWeeks = TIMELINE_BASE_WEEKS[packageKey] + areaBonus + OBJECT_TIMELINE_BONUS[objectType];
        const spread = packageKey === 'turnkey' ? 4 : 2;
        return `${minWeeks}–${minWeeks + spread} тижнів`;
    }

    /**
     * Створює рядок деталізації без використання innerHTML.
     */
    function createBreakdownItem(labelText, valueText) {
        const li = document.createElement('li');
        li.className = 'flex items-center justify-between gap-3';

        const labelSpan = document.createElement('span');
        labelSpan.textContent = labelText;

        li.appendChild(labelSpan);

        if (valueText) {
            const valueSpan = document.createElement('span');
            valueSpan.className = 'font-semibold text-white lining-nums tabular-nums shrink-0';
            valueSpan.textContent = valueText;
            li.appendChild(valueSpan);
        }

        return li;
    }

    function initCalculator() {
        const calcForm = document.getElementById('calc-form');
        const areaInput = document.getElementById('calc-area');
        const areaRange = document.getElementById('calc-area-range');
        const areaError = document.getElementById('calc-error-area');
        const objectSelect = document.getElementById('calc-object-type');
        const packageRadios = document.querySelectorAll('input[name="calc-package"]');
        const supervisionCheckbox = document.getElementById('calc-supervision');
        const viz3dCheckbox = document.getElementById('calc-viz3d');
        const totalOutput = document.getElementById('calc-total');
        const breakdownList = document.getElementById('calc-breakdown');
        const timelineOutput = document.getElementById('calc-timeline');
        const ctaBtn = document.getElementById('calc-cta-btn');

        // Тихий вихід при відсутності ключових вузлів у DOM (захист від TypeError)
        if (!areaInput || !objectSelect || !totalOutput || !ctaBtn || packageRadios.length === 0) {
            return;
        }

        let lastValidSummary = '';

        function renderErrorState(message) {
            areaInput.classList.remove('border-zinc-300');
            areaInput.classList.add('border-red-500', 'ring-2', 'ring-red-500/30');
            areaInput.setAttribute('aria-invalid', 'true');

            if (areaError) {
                areaError.textContent = message;
                areaError.classList.remove('hidden');
            }

            totalOutput.textContent = '—';

            if (timelineOutput) {
                timelineOutput.textContent = '—';
            }

            if (breakdownList) {
                const infoItem = createBreakdownItem(
                    'Введіть коректну площу (20–1000 м²), щоб побачити деталізацію.',
                    ''
                );
                infoItem.className = 'text-zinc-400';
                breakdownList.replaceChildren(infoItem);
            }

            ctaBtn.disabled = true;
            ctaBtn.setAttribute('aria-disabled', 'true');
            lastValidSummary = '';
        }

        function renderValidState(params) {
            const {
                area,
                objectType,
                packageKey,
                baseRate,
                objectCoef,
                baseCost,
                hasSupervision,
                supervisionCost,
                hasViz3d,
                viz3dCost,
                total,
                timeline
            } = params;

            areaInput.classList.remove('border-red-500', 'ring-2', 'ring-red-500/30');
            areaInput.classList.add('border-zinc-300');
            areaInput.setAttribute('aria-invalid', 'false');

            if (areaError) {
                areaError.textContent = '';
                areaError.classList.add('hidden');
            }

            totalOutput.textContent = formatUSD(total);

            if (timelineOutput) {
                timelineOutput.textContent = timeline;
            }

            if (breakdownList) {
                const items = [
                    createBreakdownItem(
                        `${PACKAGE_LABELS[packageKey]} (${area} м² × $${baseRate} × ${objectCoef.toFixed(objectCoef === 1 ? 1 : 2)})`,
                        formatUSD(baseCost)
                    )
                ];

                if (hasSupervision) {
                    items.push(createBreakdownItem('Авторський нагляд', `+${formatUSD(supervisionCost)}`));
                }

                if (hasViz3d) {
                    items.push(
                        createBreakdownItem(
                            `3D-візуалізація та комплектація (${area} м² × $${VIZ3D_RATE_PER_SQM})`,
                            `+${formatUSD(viz3dCost)}`
                        )
                    );
                }

                breakdownList.replaceChildren(...items);
            }

            ctaBtn.disabled = false;
            ctaBtn.setAttribute('aria-disabled', 'false');

            const extras = [];
            if (hasSupervision) extras.push('авторський нагляд');
            if (hasViz3d) extras.push('3D-візуалізація');
            const extrasText = extras.length > 0 ? extras.join(' + ') : 'без додаткових опцій';

            lastValidSummary = `Розрахунок: ${OBJECT_LABELS[objectType]}, ${area} м², пакет «${PACKAGE_LABELS[packageKey]}» (${extrasText}). Орієнтовний бюджет: ${formatUSD(total)} (${timeline}).`;
        }

        function recalculate(syncRangeFromInput = true) {
            const isBadInput = Boolean(areaInput.validity && areaInput.validity.badInput);
            const validation = validateArea(areaInput.value, isBadInput);

            if (!validation.valid) {
                renderErrorState(validation.error);
                return;
            }

            const area = validation.value;
            if (syncRangeFromInput && areaRange) {
                areaRange.value = String(area);
            }

            const objectType = getSafeObjectType(objectSelect);
            const packageKey = getSafePackage(packageRadios);
            const objectCoef = OBJECT_COEFS[objectType];
            const baseRate = PACKAGE_RATES[packageKey];

            const hasSupervision = Boolean(supervisionCheckbox && supervisionCheckbox.checked);
            const hasViz3d = Boolean(viz3dCheckbox && viz3dCheckbox.checked);

            const baseCost = Math.round(area * baseRate * objectCoef);
            const supervisionCost = hasSupervision ? SUPERVISION_FEE : 0;
            const viz3dCost = hasViz3d ? area * VIZ3D_RATE_PER_SQM : 0;
            const total = Math.round(area * baseRate * objectCoef + supervisionCost + viz3dCost);

            // Фінальний захисний гвард проти NaN, Infinity або невалідної суми
            if (!Number.isFinite(total) || total <= 0) {
                renderErrorState('Не вдалося виконати розрахунок. Перевірте введені параметри.');
                return;
            }

            const timeline = calculateTimeline(area, objectType, packageKey);

            renderValidState({
                area,
                objectType,
                packageKey,
                baseRate,
                objectCoef,
                baseCost,
                hasSupervision,
                supervisionCost,
                hasViz3d,
                viz3dCost,
                total,
                timeline
            });
        }

        if (calcForm) {
            calcForm.addEventListener('submit', (event) => {
                event.preventDefault();
                recalculate(true);
            });
        }

        areaInput.addEventListener('input', () => recalculate(true));
        areaInput.addEventListener('change', () => recalculate(true));

        if (areaRange) {
            const handleRangeSync = () => {
                const rangeValidation = validateArea(areaRange.value, false);
                if (!rangeValidation.valid) return;
                areaInput.value = String(rangeValidation.value);
                recalculate(false);
            };
            areaRange.addEventListener('input', handleRangeSync);
            areaRange.addEventListener('change', handleRangeSync);
        }

        objectSelect.addEventListener('change', () => recalculate(false));

        packageRadios.forEach((radio) => {
            radio.addEventListener('change', () => recalculate(false));
        });

        if (supervisionCheckbox) {
            supervisionCheckbox.addEventListener('change', () => recalculate(false));
        }

        if (viz3dCheckbox) {
            viz3dCheckbox.addEventListener('change', () => recalculate(false));
        }

        ctaBtn.addEventListener('click', () => {
            if (!lastValidSummary || ctaBtn.disabled) return;

            const messageField = document.getElementById('message');
            if (messageField) {
                messageField.value = lastValidSummary;
                messageField.dispatchEvent(new Event('input', { bubbles: true }));
            }

            const consultationSection = document.getElementById('consultation');
            if (consultationSection) {
                consultationSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }

            const usernameField = document.getElementById('username');
            const targetFocus = usernameField || messageField;
            if (targetFocus) {
                targetFocus.focus({ preventScroll: true });
            }
        });

        // Початкова ініціалізація розрахунку після завантаження сторінки
        recalculate(true);
    }

    document.addEventListener('DOMContentLoaded', initCalculator);
})();
