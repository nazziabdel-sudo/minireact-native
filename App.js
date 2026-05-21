import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import Content from './components/content';

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <Content />
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
  },
  header: {
    paddingHorizontal: 16,
    backgroundColor: '#3f51b5',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: '#e8eaf6',
  },
});
