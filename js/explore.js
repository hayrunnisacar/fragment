// API
async function searchMusic(term) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=fr&entity=song&limit=20`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Erreur : ${response.status}`);
    }
    const data = await response.json();
    console.log("Résultats de la requete :", data.results);
    return data.results;
  } catch (error) {
    console.error("Échec API :", error.message);
    return [];
  }
}

// Test focntion API
// searchMusic("jul");