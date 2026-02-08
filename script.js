// DOM Elements
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const recipesGrid = document.getElementById('recipes-grid');
const loading = document.getElementById('loading');
const noResults = document.getElementById('no-results');
const modal = document.getElementById('recipe-modal');
const modalBody = document.getElementById('modal-body');
const closeBtn = document.querySelector('.close');
const filterBtns = document.querySelectorAll('.filter-btn');

// API URL - TheMealDB is a free recipe API
const API_URL = 'https://www.themealdb.com/api/json/v1/1';

// Event Listeners
searchBtn.addEventListener('click', searchRecipes);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchRecipes();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const category = btn.dataset.category;
        if (category === 'all') {
            searchRecipes();
        } else {
            searchByCategory(category);
        }
    });
});

closeBtn.addEventListener('click', () => {
    modal.classList.remove('show');
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('show');
    }
});

// Search recipes
async function searchRecipes() {
    const query = searchInput.value.trim();
    if (!query) {
        alert('Please enter a recipe name to search');
        return;
    }

    showLoading();
    try {
        const response = await fetch(`${API_URL}/search.php?s=${query}`);
        const data = await response.json();
        displayRecipes(data.meals);
    } catch (error) {
        console.error('Error fetching recipes:', error);
        showNoResults();
    }
}

// Search by category
async function searchByCategory(category) {
    showLoading();
    try {
        const response = await fetch(`${API_URL}/filter.php?c=${category}`);
        const data = await response.json();
        displayRecipes(data.meals);
    } catch (error) {
        console.error('Error fetching recipes:', error);
        showNoResults();
    }
}

// Display recipes
function displayRecipes(meals) {
    hideLoading();
    recipesGrid.innerHTML = '';
    
    if (!meals) {
        showNoResults();
        return;
    }

    noResults.classList.remove('show');
    meals.forEach(meal => {
        const recipeCard = document.createElement('div');
        recipeCard.className = 'recipe-card';
        recipeCard.innerHTML = `
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <div class="recipe-info">
                <h3>${meal.strMeal}</h3>
                <div class="recipe-meta">
                    <span><i class="fas fa-globe"></i> ${meal.strArea || 'International'}</span>
                    <span><i class="fas fa-tag"></i> ${meal.strCategory || 'Various'}</span>
                </div>
            </div>
        `;
        
        recipeCard.addEventListener('click', () => showRecipeDetails(meal.idMeal));
        recipesGrid.appendChild(recipeCard);
    });
}

// Show recipe details in modal
async function showRecipeDetails(mealId) {
    try {
        const response = await fetch(`${API_URL}/lookup.php?i=${mealId}`);
        const data = await response.json();
        const meal = data.meals[0];

        const ingredients = [];
        for (let i = 1; i <= 20; i++) {
            if (meal[`strIngredient${i}`]) {
                ingredients.push(`
                    <li>
                        <i class="fas fa-check-circle"></i>
                        ${meal[`strMeasure${i}`]} ${meal[`strIngredient${i}`]}
                    </li>
                `);
            }
        }

        modalBody.innerHTML = `
            <div style="padding: 30px;">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}" 
                     style="width: 100%; height: 300px; object-fit: cover; border-radius: 15px; margin-bottom: 20px;">
                <h2 style="color: #333; margin-bottom: 15px;">${meal.strMeal}</h2>
                <div style="display: flex; gap: 20px; margin-bottom: 20px; color: #666;">
                    <span><i class="fas fa-globe"></i> ${meal.strArea}</span>
                    <span><i class="fas fa-tag"></i> ${meal.strCategory}</span>
                </div>
                
                <h3 style="color: #667eea; margin: 20px 0 10px;">Ingredients:</h3>
                <ul style="list-style: none; padding: 0; margin-bottom: 20px;">
                    ${ingredients.join('')}
                </ul>
                
                <h3 style="color: #667eea; margin: 20px 0 10px;">Instructions:</h3>
                <p style="line-height: 1.8; color: #666;">${meal.strInstructions}</p>
                
                ${meal.strYoutube ? `
                    <a href="${meal.strYoutube}" target="_blank" 
                       style="display: inline-block; margin-top: 20px; padding: 15px 30px; 
                       background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                       color: white; text-decoration: none; border-radius: 50px; font-weight: 600;">
                        <i class="fab fa-youtube"></i> Watch Video Tutorial
                    </a>
                ` : ''}
            </div>
        `;

        modal.classList.add('show');
    } catch (error) {
        console.error('Error fetching recipe details:', error);
    }
}

// Helper functions
function showLoading() {
    loading.classList.add('show');
    recipesGrid.innerHTML = '';
    noResults.classList.remove('show');
}

function hideLoading() {
    loading.classList.remove('show');
}

function showNoResults() {
    hideLoading();
    noResults.classList.add('show');
    recipesGrid.innerHTML = '';
}

// Load some default recipes on page load
window.addEventListener('load', () => {
    searchInput.value = 'chicken';
    searchRecipes();
});
