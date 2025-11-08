// Main Application Controller

class UnitConverterApp {
    constructor() {
        this.currentCategory = 'length';
        this.favorites = this.loadFavorites();
        this.initializeElements();
        this.attachEventListeners();
        this.loadCategory(this.currentCategory);
        this.renderFavorites();
    }

    // Initialize DOM elements
    initializeElements() {
        this.elements = {
            categoryTabs: document.querySelectorAll('.tab-btn'),
            fromValue: document.getElementById('fromValue'),
            toValue: document.getElementById('toValue'),
            fromUnit: document.getElementById('fromUnit'),
            toUnit: document.getElementById('toUnit'),
            swapBtn: document.getElementById('swapBtn'),
            clearBtn: document.getElementById('clearBtn'),
            addFavoriteBtn: document.getElementById('addFavoriteBtn'),
            showFormulasBtn: document.getElementById('showFormulasBtn'),
            favoritesList: document.getElementById('favoritesList'),
            formulaModal: document.getElementById('formulaModal'),
            closeModalBtn: document.getElementById('closeModalBtn'),
            formulaContent: document.getElementById('formulaContent')
        };
    }

    // Attach event listeners
    attachEventListeners() {
        // Category tabs
        this.elements.categoryTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchCategory(e.target.dataset.category);
            });
        });

        // Input value changes
        this.elements.fromValue.addEventListener('input', () => this.performConversion());
        this.elements.fromUnit.addEventListener('change', () => this.performConversion());
        this.elements.toUnit.addEventListener('change', () => this.performConversion());

        // Buttons
        this.elements.swapBtn.addEventListener('click', () => this.swapUnits());
        this.elements.clearBtn.addEventListener('click', () => this.clearInputs());
        this.elements.addFavoriteBtn.addEventListener('click', () => this.addToFavorites());
        this.elements.showFormulasBtn.addEventListener('click', () => this.showFormulas());
        this.elements.closeModalBtn.addEventListener('click', () => this.closeModal());

        // Close modal on outside click
        this.elements.formulaModal.addEventListener('click', (e) => {
            if (e.target === this.elements.formulaModal) {
                this.closeModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    // Switch category
    switchCategory(category) {
        this.currentCategory = category;

        // Update active tab
        this.elements.categoryTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.category === category);
        });

        this.loadCategory(category);
        this.clearInputs();
    }

    // Load units for a category
    loadCategory(category) {
        const units = UnitConverter.getUnits(category);

        // Clear existing options
        this.elements.fromUnit.innerHTML = '';
        this.elements.toUnit.innerHTML = '';

        // Populate dropdowns
        Object.keys(units).forEach((unitKey, index) => {
            const unit = units[unitKey];

            const fromOption = new Option(unit.name, unitKey);
            const toOption = new Option(unit.name, unitKey);

            this.elements.fromUnit.add(fromOption);
            this.elements.toUnit.add(toOption);

            // Set default selections (first and second unit)
            if (index === 1) {
                this.elements.toUnit.value = unitKey;
            }
        });
    }

    // Perform conversion
    performConversion() {
        const fromValue = this.elements.fromValue.value;
        const fromUnit = this.elements.fromUnit.value;
        const toUnit = this.elements.toUnit.value;

        if (!fromValue) {
            this.elements.toValue.value = '';
            return;
        }

        const result = UnitConverter.convert(
            fromValue,
            fromUnit,
            toUnit,
            this.currentCategory
        );

        this.elements.toValue.value = result;
    }

    // Swap units
    swapUnits() {
        // Swap dropdown values
        const tempUnit = this.elements.fromUnit.value;
        this.elements.fromUnit.value = this.elements.toUnit.value;
        this.elements.toUnit.value = tempUnit;

        // Swap input values
        const tempValue = this.elements.fromValue.value;
        this.elements.fromValue.value = this.elements.toValue.value;
        this.elements.toValue.value = tempValue;

        this.performConversion();
    }

    // Clear inputs
    clearInputs() {
        this.elements.fromValue.value = '';
        this.elements.toValue.value = '';
        this.elements.fromValue.focus();
    }

    // Add current conversion to favorites
    addToFavorites() {
        const fromValue = this.elements.fromValue.value;
        const fromUnit = this.elements.fromUnit.value;
        const toUnit = this.elements.toUnit.value;

        if (!fromValue) {
            alert('Please enter a value to convert before adding to favorites.');
            return;
        }

        const units = UnitConverter.getUnits(this.currentCategory);
        const favorite = {
            id: Date.now(),
            category: this.currentCategory,
            categoryName: UnitConverter.getCategoryName(this.currentCategory),
            fromUnit: fromUnit,
            toUnit: toUnit,
            fromUnitName: units[fromUnit].name,
            toUnitName: units[toUnit].name
        };

        // Check for duplicates
        const isDuplicate = this.favorites.some(fav =>
            fav.category === favorite.category &&
            fav.fromUnit === favorite.fromUnit &&
            fav.toUnit === favorite.toUnit
        );

        if (isDuplicate) {
            alert('This conversion is already in your favorites!');
            return;
        }

        this.favorites.unshift(favorite);
        this.saveFavorites();
        this.renderFavorites();

        // Show success feedback
        this.showFeedback('Added to favorites! ⭐');
    }

    // Remove from favorites
    removeFromFavorites(id) {
        this.favorites = this.favorites.filter(fav => fav.id !== id);
        this.saveFavorites();
        this.renderFavorites();
    }

    // Load favorite conversion
    loadFavorite(favorite) {
        // Switch to the category if different
        if (this.currentCategory !== favorite.category) {
            this.switchCategory(favorite.category);
        }

        // Set the units
        this.elements.fromUnit.value = favorite.fromUnit;
        this.elements.toUnit.value = favorite.toUnit;

        // Focus on input
        this.elements.fromValue.focus();
    }

    // Render favorites list
    renderFavorites() {
        if (this.favorites.length === 0) {
            this.elements.favoritesList.innerHTML = `
                <p class="empty-state">No favorites yet. Add your frequently used conversions!</p>
            `;
            return;
        }

        this.elements.favoritesList.innerHTML = this.favorites.map(fav => `
            <div class="favorite-item" data-id="${fav.id}">
                <div class="favorite-info">
                    <div class="favorite-category">${fav.categoryName}</div>
                    <div class="favorite-conversion">
                        ${fav.fromUnitName} → ${fav.toUnitName}
                    </div>
                </div>
                <div class="favorite-actions">
                    <button class="favorite-btn use-btn" onclick="app.loadFavorite(${JSON.stringify(fav).replace(/"/g, '&quot;')})">
                        Use
                    </button>
                    <button class="favorite-btn delete" onclick="app.removeFromFavorites(${fav.id})">
                        Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Show formulas modal
    showFormulas() {
        const formulas = UnitConverter.getFormulas(this.currentCategory);
        const categoryName = UnitConverter.getCategoryName(this.currentCategory);

        this.elements.formulaContent.innerHTML = `
            <div class="formula-category">
                <h3>${categoryName} Conversion Formulas</h3>
                ${formulas.map(formula => `
                    <div class="formula-item">
                        <strong>${formula.name}</strong>
                        <code>${formula.formula}</code>
                    </div>
                `).join('')}
            </div>
        `;

        this.elements.formulaModal.classList.add('active');
    }

    // Close modal
    closeModal() {
        this.elements.formulaModal.classList.remove('active');
    }

    // Show feedback message
    showFeedback(message) {
        const feedback = document.createElement('div');
        feedback.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #10b981;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 2000;
            animation: fadeIn 0.3s ease;
        `;
        feedback.textContent = message;
        document.body.appendChild(feedback);

        setTimeout(() => {
            feedback.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => feedback.remove(), 300);
        }, 2000);
    }

    // Save favorites to localStorage
    saveFavorites() {
        localStorage.setItem('unitConverterFavorites', JSON.stringify(this.favorites));
    }

    // Load favorites from localStorage
    loadFavorites() {
        try {
            const saved = localStorage.getItem('unitConverterFavorites');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error('Error loading favorites:', e);
            return [];
        }
    }
}

// Initialize app when DOM is ready
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new UnitConverterApp();
});

// Add fadeOut animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translateY(0); }
        to { opacity: 0; transform: translateY(-10px); }
    }
`;
document.head.appendChild(style);
