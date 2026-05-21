import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ImageBackground,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
  StyleSheet,
} from 'react-native';
import Menu from './menu';

const API_BASE = 'https://www.themealdb.com/api/json/v1/1';

const Content = () => {
  const [meals, setMeals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMeal, setSelectedMeal] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchMealsByCategory(selectedCategory);
    }
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/categories.php`);
      const json = await response.json();
      const categoryList = json.categories || [];
      setCategories(categoryList);
      if (!selectedCategory && categoryList.length) {
        setSelectedCategory(categoryList[0].strCategory);
      }
      setError('');
    } catch (err) {
      setError('Unable to load categories.');
    } finally {
      setLoading(false);
    }
  };

  const fetchMealsByCategory = async (category) => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${API_BASE}/filter.php?c=${encodeURIComponent(category)}`);
      const json = await response.json();
      setMeals(json.meals || []);
    } catch (err) {
      setMeals([]);
      setError('Unable to load meals.');
    } finally {
      setLoading(false);
    }
  };

  const fetchMealDetails = async (mealId) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/lookup.php?i=${mealId}`);
      const json = await response.json();
      const meal = json.meals?.[0] || null;
      setSelectedMeal(meal);
      setError(meal ? '' : 'Details not available.');
    } catch (err) {
      setSelectedMeal(null);
      setError('Unable to load meal details.');
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = (category) => {
    setSelectedMeal(null);
    setSelectedCategory(category);
  };

  const handleMealPress = (meal) => {
    fetchMealDetails(meal.idMeal);
  };

  const getIngredients = (meal) => {
    if (!meal) return [];
    const list = [];
    for (let i = 1; i <= 20; i += 1) {
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ingredient && ingredient.trim()) {
        list.push(`${ingredient.trim()}${measure ? ` • ${measure.trim()}` : ''}`);
      }
    }
    return list;
  };

  const getSteps = (meal) => {
    if (!meal || !meal.strInstructions) return [];
    const raw = meal.strInstructions.trim();
    const lines = raw.split(/\r?\n/).filter((line) => line.trim());
    if (lines.length > 1) {
      return lines;
    }
    const sentences = raw
      .split(/\.\s+/)
      .map((step) => step.trim())
      .filter(Boolean);
    return sentences.map((step) => (step.endsWith('.') ? step : `${step}.`));
  };

  const getYoutubeId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
    return match?.[1] ?? null;
  };

  const openYoutube = (url) => {
    if (!url) return;
    Linking.openURL(url).catch(() => setError('Unable to open video.'));
  };

  const renderMeal = ({ item }) => (
    <Pressable style={styles.mealCard} onPress={() => handleMealPress(item)}>
      <Image source={{ uri: item.strMealThumb }} style={styles.mealImage} />
      <Text style={styles.mealLabel}>{item.strMeal}</Text>
    </Pressable>
  );

  const renderDetail = () => {
    if (!selectedMeal) return null;
    const ingredients = getIngredients(selectedMeal);
    return (
      <ScrollView style={styles.detailContainer} showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} contentContainerStyle={styles.detailContent}>
        <Pressable style={styles.backButton} onPress={() => setSelectedMeal(null)}>
          <Text style={styles.backText}>← Go back</Text>
        </Pressable>
        {selectedMeal.strYoutube ? (
          <Pressable style={styles.videoWrapper} onPress={() => openYoutube(selectedMeal.strYoutube)}>
            <ImageBackground
              source={{ uri: selectedMeal.strMealThumb }}
              style={styles.videoWrapper}
              imageStyle={styles.detailImage}
            >
              <View style={styles.playOverlay}>
                <Text style={styles.playIcon}>▶</Text>
              </View>
            </ImageBackground>
          </Pressable>
        ) : (
          <Image source={{ uri: selectedMeal.strMealThumb }} style={styles.detailImage} />
        )}
        <Text style={styles.detailTitle}>{selectedMeal.strMeal}</Text>
        <Text style={styles.detailSubtitle}>{selectedMeal.strArea} • {selectedMeal.strCategory}</Text>

        {selectedMeal.strYoutube ? (
          <Pressable style={styles.watchButton} onPress={() => openYoutube(selectedMeal.strYoutube)}>
            <Text style={styles.watchText}>Open video in YouTube</Text>
          </Pressable>
        ) : (
          <Text style={styles.noVideoText}>No video available for this recipe.</Text>
        )}

        <Text style={styles.sectionTitle}>Ingredients</Text>
        {ingredients.map((entry) => (
          <Text key={entry} style={styles.ingredientText}>• {entry}</Text>
        ))}

        <Text style={styles.sectionTitle}>Instructions</Text>
        {getSteps(selectedMeal).map((step, index) => (
          <View key={`step-${index}`} style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      {selectedMeal ? (
        <>{renderDetail()}</>
      ) : (
        <>
          <Text style={styles.categoryTitle}>Categories</Text>
          <Menu categories={categories} selected={selectedCategory} onSelect={handleCategorySelect} />
          <Text style={styles.sectionHeader}>Plats de la catégorie: {selectedCategory || '...'} </Text>

          {loading ? (
            <ActivityIndicator style={styles.loader} size="large" color="#3f51b5" />
          ) : error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : (
            <FlatList
              data={meals}
              keyExtractor={(item) => item.idMeal}
              renderItem={renderMeal}
              numColumns={2}
              columnWrapperStyle={styles.row}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={<Text style={styles.emptyText}>Aucun plat trouvé.</Text>}
            />
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 14,
    backgroundColor: '#f7f6fb',
  },
  categoryTitle: {
    fontSize: 18,
    color: '#111',
    marginBottom: 10,
    fontWeight: '700',
  },
  sectionHeader: {
    marginTop: 10,
    marginBottom: 14,
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  loader: {
    marginTop: 40,
  },
  list: {
    paddingBottom: 30,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  mealCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 18,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  mealImage: {
    width: '100%',
    height: 140,
  },
  mealLabel: {
    padding: 10,
    fontSize: 14,
    alignSelf: 'center',
    fontWeight: '700',
    color: '#000',
  },
  errorText: {
    marginTop: 24,
    color: '#d32f2f',
    textAlign: 'center',
    fontSize: 16,
  },
  emptyText: {
    marginTop: 24,
    color: '#757575',
    textAlign: 'center',
    fontSize: 16,
  },
  detailContainer: {
    flex: 1,
  },
  detailContent: {
    paddingBottom: 30,
  },
  backButton: {
    marginBottom: 10,
    paddingVertical: 8,
  },
  backText: {
    color: '#3f51b5',
    fontSize: 16,
    fontWeight: '700',
  },
  detailImage: {
    width: '100%',
    height: 220,
    borderRadius: 18,
    marginBottom: 14,
  },
  videoWrapper: {
    width: '100%',
    height: 220,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 14,
    backgroundColor: '#000',
  },
  playOverlay: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111',
    marginBottom: 4,
  },
  detailSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 14,
  },
  watchButton: {
    backgroundColor: '#d32f2f',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 14,
  },
  watchText: {
    color: '#fff',
    fontWeight: '700',
  },
  noVideoText: {
    marginBottom: 14,
    color: '#757575',
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
    color: '#111',
  },
  ingredientText: {
    fontSize: 14,
    color: '#444',
    marginBottom: 6,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3f51b5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    color: '#fff',
    fontWeight: '700',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#444',
    lineHeight: 22,
  },
  instructionText: {
    fontSize: 14,
    color: '#444',
    lineHeight: 22,
  },
});

export default Content;
