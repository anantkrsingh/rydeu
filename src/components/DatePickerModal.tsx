import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
  FlatList,
} from 'react-native';
import moment from 'moment';
import Icon from "@react-native-vector-icons/fontawesome6"

interface DatePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onDateSelect: (date: moment.Moment) => void;
  selectedDate: moment.Moment | null;
}

interface MonthData {
  month: moment.Moment;
  id: string;
}

const DatePickerModal: React.FC<DatePickerModalProps> = ({
  visible,
  onClose,
  onDateSelect,
  selectedDate,
}) => {
  const screenWidth = Dimensions.get('window').width;
  const modalContentWidth = screenWidth * 0.9 > 400 ? 400 : screenWidth * 0.9;
  const itemWidth = modalContentWidth - 40; 
  const dayWidth = itemWidth / 7;
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(6); 

  const generateMonths = (): MonthData[] => {
    const months: MonthData[] = [];
    const currentMonth = moment().startOf('month');
    
    for (let i = -6; i <= 6; i++) {
      const month = currentMonth.clone().add(i, 'months');
      months.push({
        month,
        id: month.format('YYYY-MM'),
      });
    }
    
    return months;
  };

  const [months] = useState<MonthData[]>(generateMonths());

  useEffect(() => {
    if (visible && flatListRef.current) {
      let targetIndex = 6; 
      if (selectedDate) {
        const selectedMonth = selectedDate.clone().startOf('month');
        const currentMonth = moment().startOf('month');
        const monthsDiff = selectedMonth.diff(currentMonth, 'months');
        const index = 6 + monthsDiff;
        if (index >= 0 && index < months.length) {
          targetIndex = index;
        }
      }
      
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index: targetIndex,
          animated: false,
        });
        setCurrentIndex(targetIndex);
      }, 100);
    }
  }, [visible, selectedDate, months.length]);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const generateMonth = (month: moment.Moment) => {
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

  const handleDateSelect = (date: moment.Moment) => {
    if (!date.isBefore(moment(), 'day')) {
      onDateSelect(date);
      onClose();
    }
  };

  const renderMonth = ({ item }: { item: MonthData }) => {
    const days = generateMonth(item.month);

    return (
      <View style={[styles.monthView, { width: itemWidth }]}>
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
                onPress={() => handleDateSelect(day)}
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

  const goToPreviousMonth = () => {
    if (currentIndex > 0 && flatListRef.current) {
      const newIndex = currentIndex - 1;
      flatListRef.current.scrollToIndex({
        index: newIndex,
        animated: true,
      });
    }
  };

  const goToNextMonth = () => {
    if (currentIndex < months.length - 1 && flatListRef.current) {
      const newIndex = currentIndex + 1;
      flatListRef.current.scrollToIndex({
        index: newIndex,
        animated: true,
      });
    }
  };

  const handleMomentumScrollEnd = (event: any) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / itemWidth);
    if (index >= 0 && index < months.length) {
      setCurrentIndex(index);
    }
  };

  const currentMonthName = months[currentIndex]?.month.format('MMMM YYYY') || '';

  // Calculate fixed height (6 rows max for any month: 42px per row + 50px for weekdays header)
  const fixedCalendarHeight = 6 * 42 + 50;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { width: modalContentWidth }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={goToPreviousMonth}
              style={styles.navButton}
              disabled={currentIndex === 0}
            >
              <Text
                style={[
                  styles.navButtonText,
                  currentIndex === 0 && styles.navButtonDisabled,
                ]}
              >
                <Icon name="chevron-left" size={20} color="#007AFF" iconStyle="solid" />
              </Text>
            </TouchableOpacity>
            <Text style={styles.monthTitle}>{currentMonthName}</Text>
            <TouchableOpacity
              onPress={goToNextMonth}
              style={styles.navButton}
              disabled={currentIndex === months.length - 1}
            >
              <Text
                style={[
                  styles.navButtonText,
                  currentIndex === months.length - 1 && styles.navButtonDisabled,
                ]}
              >
                <Icon name="chevron-right" size={20} color="#007AFF" iconStyle="solid" />
              </Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.calendarWrapper, { height: fixedCalendarHeight }]}>
            <FlatList
              ref={flatListRef}
              data={months}
              renderItem={renderMonth}
              keyExtractor={(item) => item.id}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleMomentumScrollEnd}
              decelerationRate="fast"
              snapToInterval={itemWidth}
              snapToAlignment="start"
              getItemLayout={(data, index) => ({
                length: itemWidth,
                offset: itemWidth * index,
                index,
              })}
              onScrollToIndexFailed={(info) => {
                // Fallback if scroll fails
                setTimeout(() => {
                  flatListRef.current?.scrollToIndex({
                    index: info.index,
                    animated: false,
                  });
                }, 100);
              }}
            />
          </View>

          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  monthTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  navButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
  },
  navButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  navButtonDisabled: {
    color: '#ccc',
  },
  calendarWrapper: {
    marginBottom: 20,
    overflow: 'hidden',
  },
  monthView: {
    paddingHorizontal: 0,
  },
  weekDaysContainer: {
    flexDirection: 'row',
    marginBottom: 12,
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
    minHeight: 252, // 6 rows * 42px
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
  closeButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});

export default DatePickerModal;
