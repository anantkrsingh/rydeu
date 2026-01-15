import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import moment from 'moment';

interface TimePickerProps {
  onTimeSelect: (time: moment.Moment) => void;
  selectedTime: moment.Moment | null;
  selectedDate: moment.Moment | null;
}

const TimePicker: React.FC<TimePickerProps> = ({ onTimeSelect, selectedTime, selectedDate }) => {
  const generateTimeSlots = () => {
    const slots: moment.Moment[] = [];
    const start = moment().set({ hour: 0, minute: 0, second: 0 });
    const end = moment().set({ hour: 23, minute: 30, second: 0 });

    let current = start.clone();
    while (current.isSameOrBefore(end)) {
      slots.push(current.clone());
      current.add(30, 'minutes');
    }

    return slots;
  };

  const timeSlots = generateTimeSlots();

  const handleTimeSelect = (time: moment.Moment) => {
    if (selectedDate) {
      const combinedDateTime = selectedDate.clone().set({
        hour: time.hour(),
        minute: time.minute(),
        second: 0,
        millisecond: 0,
      });
      onTimeSelect(combinedDateTime);
    } else {
      onTimeSelect(time);
    }
  };

  const isTimeSlotDisabled = (time: moment.Moment) => {
    if (!selectedDate) return false;
    const combinedDateTime = selectedDate.clone().set({
      hour: time.hour(),
      minute: time.minute(),
    });
    return combinedDateTime.isBefore(moment());
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Time</Text>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {timeSlots.map((time, index) => {
          const isSelected = selectedTime && time.isSame(selectedTime, 'hour') && time.isSame(selectedTime, 'minute');
          const isDisabled = isTimeSlotDisabled(time);

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.timeSlot,
                isSelected && styles.selectedTimeSlot,
                isDisabled && styles.disabledTimeSlot,
              ]}
              onPress={() => !isDisabled && handleTimeSelect(time)}
              disabled={isDisabled}
            >
              <Text
                style={[
                  styles.timeText,
                  isSelected && styles.selectedTimeText,
                  isDisabled && styles.disabledTimeText,
                ]}
              >
                {time.format('hh:mm A')}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  scrollView: {
    maxHeight: 200,
  },
  scrollContent: {
    paddingBottom: 8,
  },
  timeSlot: {
    padding: 12,
    marginVertical: 4,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedTimeSlot: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  disabledTimeSlot: {
    opacity: 0.3,
  },
  timeText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  selectedTimeText: {
    color: '#fff',
    fontWeight: '600',
  },
  disabledTimeText: {
    color: '#999',
  },
});

export default TimePicker;

