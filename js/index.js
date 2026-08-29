window.addEventListener('DOMContentLoaded', () => {

    const bmiFormEl = document.getElementById("bmi--form");
    const heightEl = document.getElementById("height");
    const weightEl = document.getElementById("weight");
    const bmiScoreEl = document.getElementById("bmi--score");
    const bmiMarkerEl = document.getElementById("bmi--marker");
    const standardUnitBtn = document.getElementById("unit--standard");
    const metricUnitBtn = document.getElementById("unit--metric");

    // Cached once instead of re-queried on every validation call.
    const heightErrorEl = bmiFormEl.querySelector("input#height+p.form__error");
    const weightErrorEl = bmiFormEl.querySelector("input#weight+p.form__error");
    const heightLabelSubEl = bmiFormEl.querySelector('label[for="height"] .form__label--sub');
    const weightLabelSubEl = bmiFormEl.querySelector('label[for="weight"] .form__label--sub');

    // Static list, safe to query once and reuse instead of re-querying on every result update.
    const sectionItemEls = document.querySelectorAll(".section__item");

    // The form only exposes a single height/weight field, so "Standard" reads them as
    // whole inches/pounds rather than a separate feet+inches split.
    let currentUnit = 'metric';
    const UNIT_RANGE = {
        metric: {
            height: { min: 120, max: 250, label: '(in cms)', unit: 'cms' },
            weight: { min: 20, max: 250, label: '(in kgs)', unit: 'kgs' }
        },
        standard: {
            height: { min: 47, max: 98, label: '(in inches)', unit: 'inches' },
            weight: { min: 44, max: 551, label: '(in lbs)', unit: 'lbs' }
        }
    };

    // Matches the BMI Category table shown in the UI (Underweight / Healthy / Overweight / Obesity).
    // Keep this in sync with the thresholds used in updateBmiResult().
    const BMI_LIMIT = {
        UNDERWEIGHT: 18.5,
        HEALTHY: 25.0,
        OVERWEIGHT: 30.0
    };

    // Left-offset of the scale marker for each BMI category (25% wide segments, centered).
    const BMI_MARKER_POSITION = {
        underweight: '12.5%',
        healthy: '37.5%',
        overweight: '62.5%',
        obesity: '87.5%'
    };

    const BMI_CATEGORY_BG = {
        underweight: "rgba(255, 215, 55, 0.2)",
        healthy: "rgba(45, 194, 34, 0.2)",
        overweight: "rgba(236, 158, 23, 0.2)",
        obesity: "rgba(236, 74, 23, 0.2)"
    };

    // CHECK FOR WHETHER INPUTS ARE VALID OR NOT
    const checkInputsAreValid = function (height, weight) {
        let result = true;
        const { height: heightRange, weight: weightRange } = UNIT_RANGE[currentUnit];
        heightErrorEl.textContent = "";
        weightErrorEl.textContent = "";

        if (height === "" && weight === "") {
            heightErrorEl.textContent = "* height is empty";
            weightErrorEl.textContent = "* weight is empty";
            result = false;
        } else if (height === "") {
            heightErrorEl.textContent = "* height is empty";
            result = false;
        } else if (weight === "") {
            weightErrorEl.textContent = "* weight is empty";
            result = false;
        } else if (height < heightRange.min || height > heightRange.max) {
            heightErrorEl.textContent = `height should be between ${heightRange.min} - ${heightRange.max} ${heightRange.unit}`;
            result = false;
        } else if (weight < weightRange.min || weight > weightRange.max) {
            weightErrorEl.textContent = `weight should be between ${weightRange.min} - ${weightRange.max} ${weightRange.unit}`;
            result = false;
        }
        return result;
    }

    // HANDLE REMOVE BACKGROUND SECTION LIST ITEM
    const removeListItemBackgroundColor = function () {
        sectionItemEls.forEach(listItem => {
            listItem.style.backgroundColor = "";
        });
    }

    // HANDLE SET BMI SCORE
    const setBmiScore = function (bmiScore, color) {
        bmiScoreEl.textContent = bmiScore;
        bmiScoreEl.style.color = color;
    }

    // HANDLE MARKER POSITION
    const setBmiMarkerPosition = function (position) {
        bmiMarkerEl.style.left = position;
    }

    // HANDLE SET BACKGROUND SECTION LIST ITEM
    const setListItemBackgroundColor = function (category) {
        document.querySelector(`.section__item--${category}`).style.backgroundColor = BMI_CATEGORY_BG[category];
    }

    // HANDLE UPDATE BMI RESULT
    // Boundaries follow the standard BMI table shown in the UI:
    // Underweight < 18.5, Healthy 18.5-24.9, Overweight 25.0-29.9, Obesity >= 30.0.
    const updateBmiResult = function (bmiValue) {
        removeListItemBackgroundColor();
        if (bmiValue < BMI_LIMIT.UNDERWEIGHT) {
            setBmiScore(bmiValue, "var(--bg-underweight)");
            setBmiMarkerPosition(BMI_MARKER_POSITION.underweight);
            setListItemBackgroundColor('underweight');
        } else if (bmiValue < BMI_LIMIT.HEALTHY) {
            setBmiScore(bmiValue, "var(--bg-healthy)");
            setBmiMarkerPosition(BMI_MARKER_POSITION.healthy);
            setListItemBackgroundColor('healthy');
        } else if (bmiValue < BMI_LIMIT.OVERWEIGHT) {
            setBmiScore(bmiValue, "var(--bg-overweight)");
            setBmiMarkerPosition(BMI_MARKER_POSITION.overweight);
            setListItemBackgroundColor('overweight');
        } else {
            setBmiScore(bmiValue, "var(--bg-obesity)");
            setBmiMarkerPosition(BMI_MARKER_POSITION.obesity);
            setListItemBackgroundColor('obesity');
        }
    }

    // Height/weight are meant to be whole numbers (min/max are also whole cms/kgs or
    // inches/lbs), so non-digit characters are stripped as they're typed instead of just
    // capping length - this also avoids miscounting length on values like "-12" or "12.5".
    const sanitizeDigitInput = function (inputEl, maxLength) {
        inputEl.value = inputEl.value.replace(/[^0-9]/g, "").slice(0, maxLength);
    }

    // Metric: weight(kg) / height(m)^2. Standard/imperial: 703 * weight(lb) / height(in)^2.
    const calculateBmi = function (height, weight) {
        if (currentUnit === 'standard') {
            return 703 * weight / Math.pow(height, 2);
        }
        return weight / Math.pow(height / 100, 2);
    }

    // Shared by the Reset button and by switching units, since values/results from one
    // unit system don't carry over meaningfully into the other.
    const resetCalculator = function () {
        heightEl.value = weightEl.value = "";
        heightErrorEl.textContent = "";
        weightErrorEl.textContent = "";
        removeListItemBackgroundColor();
        setBmiScore('_ _', 'black');
        setBmiMarkerPosition('0%');
    }

    // HANDLE UNIT TOGGLE (Standard/Metric)
    // Swaps active state, field labels and validation ranges, and clears the form.
    const setUnitSystem = function (unit) {
        currentUnit = unit;
        const { height: heightRange, weight: weightRange } = UNIT_RANGE[unit];

        heightEl.min = heightRange.min;
        heightEl.max = heightRange.max;
        heightLabelSubEl.textContent = heightRange.label;

        weightEl.min = weightRange.min;
        weightEl.max = weightRange.max;
        weightLabelSubEl.textContent = weightRange.label;

        standardUnitBtn.classList.toggle('toggle__btn--active', unit === 'standard');
        metricUnitBtn.classList.toggle('toggle__btn--active', unit === 'metric');

        resetCalculator();
    }

    standardUnitBtn.addEventListener('click', () => setUnitSystem('standard'));
    metricUnitBtn.addEventListener('click', () => setUnitSystem('metric'));

    // HANDLE HEIGHT INPUT FIELD
    heightEl.addEventListener('input', () => sanitizeDigitInput(heightEl, 3));

    // HANDLE WEIGHT INPUT FIELD
    weightEl.addEventListener('input', () => sanitizeDigitInput(weightEl, 3));

    // HANDLE BMI FORM CALCULATOR
    // Generate/Reset are type="button" (see index.html), so this only ever runs on an
    // actual click - it isn't relied on to stop a native form submit.
    bmiFormEl.addEventListener('click', (e) => {
        if (e.target.closest("#btn--generate")) {
            const heightInputVal = heightEl.value;
            const weightInputVal = weightEl.value;
            if (!checkInputsAreValid(heightInputVal, weightInputVal)) return;
            const bmiScore = calculateBmi(heightInputVal, weightInputVal);
            const roundedBmiScore = bmiScore.toFixed(2);
            updateBmiResult(roundedBmiScore);
        };

        if (e.target.closest("#btn--reset")) {
            resetCalculator();
        };

    });

});
