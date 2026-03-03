import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  Platform,
} from 'react-native';

import { useLocation } from '@/hooks/useLocation';
import { countryHazards } from '@/data/countryHazards';
import { Risk } from '@/types';
import { calculateDistance } from '@/utils/distance';
import LocationStatus from '../../components/LocationStatus2';
import RiskCard from '../../components/RiskCard';
import { MapPin } from 'lucide-react-native';

export default function MapTab() {
  const { location, isLoading, error, refetch } = useLocation();

  const [nearbyRisks, setNearbyRisks] = useState<Risk[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [locationName, setLocationName] = useState<string>('');

  useEffect(() => {
    if (!location) return;

    const isSaudi =
      location.latitude >= 16 &&
      location.latitude <= 33 &&
      location.longitude >= 34 &&
      location.longitude <= 56;

    if (isSaudi) {
      setLocationName('Saudi Arabia');

      const country = countryHazards.find((c) => c.id === 'saudi-arabia');

      if (country) {
        const combinedRisks = [
          ...country.healthHazards,
          ...country.environmentalHazards,
        ];

        setNearbyRisks(combinedRisks as any);
      } else {
        setNearbyRisks([]);
      }
    } else {
      setLocationName('Unknown Location');
      setNearbyRisks([]);
    }
  }, [location]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleRiskPress = (risk: Risk) => {
    const message = `${risk.title}\n\n${risk.description}`;

    if (Platform.OS === 'web') {
      alert(message);
    } else {
      Alert.alert(risk.title, message);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Current Location Card */}
        <View style={styles.locationCard}>
          <View style={styles.locationHeader}>
            <MapPin size={24} color="#3B82F6" />
            <Text style={styles.locationTitle}>Current Location</Text>
          </View>

          {isLoading ? (
            <Text style={styles.locationText}>Detecting your location...</Text>
          ) : error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : (
            <>
              <Text style={styles.locationText}>{locationName}</Text>
              {location && (
                <Text style={styles.coordinatesText}>
                  {location.latitude.toFixed(4)},{' '}
                  {location.longitude.toFixed(4)}
                </Text>
              )}
            </>
          )}
        </View>

        {/* Location Status */}
        <LocationStatus
          isLocationEnabled={!!location && !error}
          accuracy={location?.accuracy}
        />

        {/* All Nearby Risks */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All Nearby Risks</Text>

          {nearbyRisks.length === 0 ? (
            <Text style={styles.safeMessage}>
              Safe travels 🌍 Your health is your first destination.
            </Text>
          ) : (
            nearbyRisks.map((risk) => (
              <RiskCard
                key={risk.id}
                risk={risk}
                onPress={() => handleRiskPress(risk)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scrollView: { padding: 16 },

  locationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  locationTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },

  locationText: {
    fontSize: 16,
    fontWeight: '600',
  },

  coordinatesText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },

  errorText: {
    color: '#EF4444',
  },

  section: {
    marginBottom: 24,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },

  safeMessage: {
    marginTop: 10,
    fontSize: 14,
    color: '#6B7280',
  },
});
