import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logoutUser } from '../store/userActions';
import DatePickerModal from '../components/DatePickerModal';
import TimePickerModal from '../components/TimePickerModal';
import moment from 'moment';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

interface HomeScreenProps {
  navigation: HomeScreenNavigationProp;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.user.user);
  const [selectedDate, setSelectedDate] = useState<moment.Moment | null>(null);
  const [selectedDateTime, setSelectedDateTime] = useState<moment.Moment | null>(null);
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [timePickerVisible, setTimePickerVisible] = useState(false);

  const isSignedIn = useAppSelector((state) => state.user.isSignedIn);

  useEffect(() => {
    if (!isSignedIn) {
      navigation.replace('Login');
    }
  }, [isSignedIn, navigation]);

  const handleDateSelect = (date: moment.Moment) => {
    setSelectedDate(date);
    if (selectedDateTime) {
      const newDateTime = date.clone().set({
        hour: selectedDateTime.hour(),
        minute: selectedDateTime.minute(),
      });
      setSelectedDateTime(newDateTime);
    } else {
      setSelectedDateTime(date.clone().set({ hour: 0, minute: 0 }));
    }
  };

  const handleTimeSelect = (time: moment.Moment) => {
    setSelectedDateTime(time);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await dispatch(logoutUser());
          },
        },
      ]
    );
  };

  const getUserDisplayName = () => {
    if (user?.account) {
      const firstName = user.account.firstName || '';
      const lastName = user.account.lastName || '';
      return `${firstName} ${lastName}`.trim() || user.email;
    }
    return user?.email || 'User';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Welcome</Text>
          <Text style={styles.headerSubtitle}>{getUserDisplayName()}</Text>
          {user?.email && (
            <Text style={styles.headerEmail}>{user.email}</Text>
          )}
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Date and Time</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Date</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => setDatePickerVisible(true)}
            >
              <Text style={[styles.inputText, !selectedDate && styles.placeholderText]}>
                {selectedDate
                  ? selectedDate.format('dddd, MMMM Do YYYY')
                  : 'Select a date'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Time</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => {
                if (selectedDate) {
                  setTimePickerVisible(true);
                } else {
                  Alert.alert('Select Date First', 'Please select a date before choosing a time');
                }
              }}
              disabled={!selectedDate}
            >
              <Text
                style={[
                  styles.inputText,
                  (!selectedDateTime || !selectedDate) && styles.placeholderText,
                  !selectedDate && styles.disabledText,
                ]}
              >
                {selectedDateTime && selectedDate
                  ? selectedDateTime.format('hh:mm A')
                  : 'Select a time'}
              </Text>
            </TouchableOpacity>
          </View>

          {selectedDateTime && (
            <View style={styles.selectedDateTimeContainer}>
              <Text style={styles.selectedDateTimeLabel}>Selected Date & Time:</Text>
              <Text style={styles.selectedDateTimeText}>
                {selectedDateTime.format('dddd, MMMM Do YYYY, hh:mm A')}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <DatePickerModal
        visible={datePickerVisible}
        onClose={() => setDatePickerVisible(false)}
        onDateSelect={handleDateSelect}
        selectedDate={selectedDate}
      />

      <TimePickerModal
        visible={timePickerVisible}
        onClose={() => setTimePickerVisible(false)}
        onTimeSelect={handleTimeSelect}
        selectedTime={selectedDateTime}
        selectedDate={selectedDate}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 2,
  },
  headerEmail: {
    fontSize: 14,
    color: '#999',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    minHeight: 50,
    justifyContent: 'center',
  },
  inputText: {
    fontSize: 16,
    color: '#333',
  },
  placeholderText: {
    color: '#999',
  },
  disabledText: {
    color: '#ccc',
  },
  selectedDateTimeContainer: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  selectedDateTimeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  selectedDateTimeText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
  },
});

export default HomeScreen;

