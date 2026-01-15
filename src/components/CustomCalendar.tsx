import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import moment from 'moment';

interface CustomCalendarProps {
  onDateSelect: (date: moment.Moment) => void;
  selectedDate: moment.Moment | null;
}

const CustomCalendar: React.FC<CustomCalendarProps> = ({ onDateSelect, selectedDate }) => {
  const monthsToShow = 6;
  const screenWidth = Dimensions.get('window').width;
  const dayWidth = (screenWidth - 48) / 7;
  const currentStartMonth = moment().startOf('month');

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const generateMonth = (startMonth: moment.Moment) => {
    const month = startMonth.clone();
    const days: (moment.Moment | null)[] = [];
    
    const firstDay = month.clone().startOf('month');
    const lastDay = month.clone().endOf('month');
    const startDate = firstDay.clone().startOf('week');
    const endDate = lastDay.clone().endOf('week');

    let currentDate = startDate.clone();
    while (currentDate.isSameOrBefore(endDate, 'day')) {
      if (currentDate.isSame(month, 'month')) {
        days.push(currentDate.clone());
      } else {
        days.push(null);
      }
      currentDate.add(1, 'day');
    }

    return days;
  };

  const renderMonth = (monthStart: moment.Moment, index: number) => {
    const days = generateMonth(monthStart);
    const monthName = monthStart.format('MMMM YYYY');

    return (
      <View key={index} style={styles.monthContainer}>
        <Text style={styles.monthTitle}>{monthName}</Text>
        <View style={styles.weekDaysContainer}>
          {weekDays.map((day, idx) => (
            <View key={idx} style={[styles.weekDayHeader, { width: dayWidth }]}>
              <Text style={styles.weekDayText}>{day}</Text>
            </View>
          ))}
        </View>
        <View style={styles.daysContainer}>
          {days.map((day, idx) => {
            if (!day) {
              return <View key={idx} style={[styles.dayCell, { width: dayWidth }]} />;
            }

            const isSelected = selectedDate && day.isSame(selectedDate, 'day');
            const isToday = day.isSame(moment(), 'day');
            const isPast = day.isBefore(moment(), 'day');

            return (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.dayCell,
                  { width: dayWidth },
                  isSelected && styles.selectedDay,
                  isToday && !isSelected && styles.todayDay,
                  isPast && styles.pastDay,
                ]}
                onPress={() => !isPast && onDateSelect(day)}
                disabled={isPast}
              >
                <Text
                  style={[
                    styles.dayText,
                    isSelected && styles.selectedDayText,
                    isToday && !isSelected && styles.todayDayText,
                    isPast && styles.pastDayText,
                  ]}
                >
                  {day.format('D')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const months = Array.from({ length: monthsToShow }, (_, i) =>
    currentStartMonth.clone().add(i, 'months')
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {months.map((month, index) => renderMonth(month, index))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  monthContainer: {
    marginBottom: 32,
  },
  monthTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  weekDaysContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekDayHeader: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  dayText: {
    fontSize: 14,
    color: '#333',
  },
  selectedDay: {
    backgroundColor: '#007AFF',
    borderRadius: 20,
  },
  selectedDayText: {
    color: '#fff',
    fontWeight: '600',
  },
  todayDay: {
    backgroundColor: '#E3F2FD',
    borderRadius: 20,
  },
  todayDayText: {
    color: '#007AFF',
    fontWeight: '600',
  },
  pastDay: {
    opacity: 0.3,
  },
  pastDayText: {
    color: '#999',
  },
});

export default CustomCalendar;

