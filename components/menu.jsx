import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';

const Menu = ({ categories = [], selected, onSelect }) => (
  <View style={styles.wrapper}>
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {categories.map((category) => {
        const isActive = selected === category.strCategory;
        return (
          <TouchableOpacity
            key={category.idCategory}
            style={[styles.button, isActive && styles.buttonActive]}
            onPress={() => onSelect(category.strCategory)}
          >
            <Image source={{ uri: category.strCategoryThumb }} style={styles.icon} />
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {category.strCategory}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  row: {
    paddingHorizontal: 4,
  },
  button: {
    width: 104,
    marginRight: 12,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 8,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  buttonActive: {
    backgroundColor: '#ff5252',
  },
  icon: {
    objectFit: 'cover',
    width: 104,
    height: 72,
    borderRadius: 16,
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#222',
    textAlign: 'center',
  },
  labelActive: {
    color: '#fff',
  },
});

export default Menu;
