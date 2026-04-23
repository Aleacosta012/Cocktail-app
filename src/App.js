import React, { useState, useEffect } from 'react';

function App() {
  const [cocktails, setCocktails] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [category, setCategory] = useState('Cocktail');
  const [categories, setCategories] = useState([]);
  const [favorites, setFavorites] = useState(
  JSON.parse(localStorage.getItem('favorites')) || []
);

  useEffect(() => {
    fetch('https://www.thecocktaildb.com/api/json/v1/1/list.php?c=list')
      .then(res => res.json())
      .then(data => setCategories(data.drinks || []));
  }, []);

  useEffect(() => {
    if (search) {
      fetch(`https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${search}`)
        .then(res => res.json())
        .then(data => setCocktails(data.drinks || []));
    } else {
      fetch(`https://www.thecocktaildb.com/api/json/v1/1/filter.php?c=${category}`)
        .then(res => res.json())
        .then(data => setCocktails(data.drinks || []));
    }
  }, [search, category]);

  const getIngredients = (cocktail) => {
    let ingredients = [];
    for (let i = 1; i <= 15; i++) {
      const ingredient = cocktail[`strIngredient${i}`];
      const measure = cocktail[`strMeasure${i}`];
      if (ingredient) ingredients.push(`${measure || ''} ${ingredient}`.trim());
    }
    return ingredients;
  };

  const handleCardClick = (c) => {
    if (c.strInstructions) {
      setSelected(c);
    } else {
      fetch(`https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=${c.idDrink}`)
        .then(res => res.json())
        .then(data => setSelected(data.drinks[0]));
    }
  };
  const toggleFavorite = (cocktail) => {
    if (favorites.some(f => f.idDrink === cocktail.idDrink)) {
      setFavorites(favorites.filter(f => f.idDrink !== cocktail.idDrink))
    } else {
      setFavorites([...favorites, cocktail])
   }

  }
      useEffect(() => {
  localStorage.setItem('favorites', JSON.stringify(favorites));
}, [favorites]);


  return (
    <div style={{ fontFamily: 'Arial', padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center' }}>🍹 Cocktail Finder</h1>

      {/* BUSCADOR */}
      <input
        type="text"
        placeholder="Search a cocktail by name..."
        onChange={e => setSearch(e.target.value)}
        style={{ width: '100%', padding: '10px', fontSize: '16px', marginBottom: '15px', boxSizing: 'border-box', borderRadius: '8px', border: '1px solid #ddd' }}
      />

      {/* CATEGORÍAS */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '25px' }}>
        {categories.map(cat => (
          <button
            key={cat.strCategory}
            onClick={() => { setCategory(cat.strCategory); setSearch(''); }}
            style={{
              padding: '8px 14px',
              borderRadius: '20px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '13px',
              background: category === cat.strCategory && !search ? '#e74c3c' : '#f0f0f0',
              color: category === cat.strCategory && !search ? 'white' : '#333',
              fontWeight: category === cat.strCategory && !search ? 'bold' : 'normal'
            }}
          >
            {cat.strCategory}
          </button>
        ))}
      </div>

      {/* MODAL */}
      {selected && (
        <div onClick={() => setSelected(null)} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: '15px', padding: '30px', maxWidth: '500px', width: '90%', maxHeight: '80vh', overflowY: 'auto' }}>
            <img src={selected.strDrinkThumb} alt={selected.strDrink} style={{ width: '100%', borderRadius: '10px' }} />
            <h2>{selected.strDrink}</h2>
            <p><strong>Categoría:</strong> {selected.strCategory}</p>
            <p><strong>Vaso:</strong> {selected.strGlass}</p>
            <h3>Ingredientes:</h3>
            <ul>
              {getIngredients(selected).map((ing, i) => <li key={i}>{ing}</li>)}
            </ul>
            <h3>Preparación:</h3>
            <p>{selected.strInstructions}</p>
            <button onClick={() => setSelected(null)} style={{ marginTop: '15px', padding: '10px 20px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', width: '100%' }}>
              Cerrar
            </button>
          </div>
        </div>
      )}



    {favorites.length > 0 && (
  <div>
    <h2>❤️ Mis Favoritos</h2>
          <p style={{ color: '#666', marginBottom: '15px' }}>{cocktails.length} cócteles encontrados</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
        {favorites.map(c => (
          <div key={c.idDrink} onClick={() => handleCardClick(c)}
            style={{ border: '1px solid #ddd', borderRadius: '10px', overflow: 'hidden', textAlign: 'center', cursor: 'pointer' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
            <img src={c.strDrinkThumb} alt={c.strDrink} style={{ width: '100%' }} />
            <h3 style={{ padding: '10px', fontSize: '14px' }}>{c.strDrink}</h3>
            <button
              onClick={(e) => { e.stopPropagation(); toggleFavorite(c); }}
              style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', marginBottom: '10px' }}
            >
              {favorites.some(f => f.idDrink === c.idDrink) ? '❤️' : '🤍'}
            </button>
          </div>
        ))}
      </div>
    
    
  </div>
)}
      {/* GRILLA */}


      <p style={{ color: '#666', marginBottom: '15px' }}>{cocktails.length} cócteles encontrados</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
        {cocktails.map(c => (
          <div key={c.idDrink} onClick={() => handleCardClick(c)}
            style={{ border: '1px solid #ddd', borderRadius: '10px', overflow: 'hidden', textAlign: 'center', cursor: 'pointer' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
            <img src={c.strDrinkThumb} alt={c.strDrink} style={{ width: '100%' }} />
            <h3 style={{ padding: '10px', fontSize: '14px' }}>{c.strDrink}</h3>
            <button
              onClick={(e) => { e.stopPropagation(); toggleFavorite(c); }}
              style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', marginBottom: '10px' }}
            >
              {favorites.some(f => f.idDrink === c.idDrink) ? '❤️' : '🤍'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;