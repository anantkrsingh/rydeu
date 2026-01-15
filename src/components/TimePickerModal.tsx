import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
} from 'react-native';
import moment from 'moment';

interface TimePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onTimeSelect: (time: moment.Moment) => void;
  selectedTime: moment.Moment | null;
  selectedDate: moment.Moment | null;
}

const TimePickerModal: React.FC<TimePickerModalProps> = ({
  visible,
  onClose,
  onTimeSelect,
  selectedTime,
  selectedDate,
}) => {
  const [selectedHour, setSelectedHour] = useState<number>(0);
  const [selectedMinute, setSelectedMinute] = useState<number>(0);
  const hoursListRef = useRef<FlatList>(null);
  const minutesListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (visible) {
      if (selectedTime) {
        setSelectedHour(selectedTime.hour());
        setSelectedMinute(selectedTime.minute());
        setTimeout(() => {
          hoursListRef.current?.scrollToIndex({
            index: selectedTime.hour(),
            animated: false,
          });
          minutesListRef.current?.scrollToIndex({
            index: selectedTime.minute(),
            animated: false,
          });
        }, 100);
      } else {
        const now = moment();
        setSelectedHour(now.hour());
        setSelectedMinute(now.minute());
        setTimeout(() => {
          hoursListRef.current?.scrollToIndex({
            index: now.hour(),
            animated: false,
          });
          minutesListRef.current?.scrollToIndex({
            index: now.minute(),
            animated: false,
          });
        }, 100);
      }
    }
  }, [visible, selectedTime]);

  const hours = Array.from({ length: 24 }, (_, i) => i); 
  const minutes = Array.from({ length: 60 }, (_, i) => i);

  const handleConfirm = () => {
    if (selectedDate) {
      const combinedDateTime = selectedDate.clone().set({
        hour: selectedHour,
        minute: selectedMinute,
        second: 0,
        millisecond: 0,
      });
      
      if (combinedDateTime.isBefore(moment())) {
        return;
      }
      
      onTimeSelect(combinedDateTime);
      onClose();
    } else {
      const time = moment().set({
        hour: selectedHour,
        minute: selectedMinute,
        second: 0,
        millisecond: 0,
      });
      onTimeSelect(time);
      onClose();
    }
  };

  const isTimeDisabled = () => {
    if (!selectedDate) return false;
    const combinedDateTime = selectedDate.clone().set({
      hour: selectedHour,
      minute: selectedMinute,
    });
    return combinedDateTime.isBefore(moment());
  };

  const itemHeight = 50;
  const listHeight = 200;

  const renderHourItem = ({ item, index }: { item: number; index: number }) => {
    const isSelected = selectedHour === item;
    
    return (
      <TouchableOpacity
        style={[
          styles.timeItem,
          { height: itemHeight },
          isSelected && styles.selectedTimeItem,
        ]}
        onPress={() => setSelectedHour(item)}
      >
        <Text
          style={[
            styles.timeItemText,
            isSelected && styles.selectedTimeItemText,
          ]}
        >
          {item.toString().padStart(2, '0')}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderMinuteItem = ({ item, index }: { item: number; index: number }) => {
    const isSelected = selectedMinute === item;
    
    return (
      <TouchableOpacity
        style={[
          styles.timeItem,
          { height: itemHeight },
          isSelected && styles.selectedTimeItem,
        ]}
        onPress={() => setSelectedMinute(item)}
      >
        <Text
          style={[
            styles.timeItemText,
            isSelected && styles.selectedTimeItemText,
          ]}
        >
          {item.toString().padStart(2, '0')}
        </Text>
      </TouchableOpacity>
    );
  };

  const getItemLayout = (data: any, index: number) => ({
    length: itemHeight,
    offset: itemHeight * index,
    index,
  });

  const handleHourScroll = (event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / itemHeight);
    if (index >= 0 && index < 24) {
      setSelectedHour(index);
    }
  };

  const handleMinuteScroll = (event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / itemHeight);
    if (index >= 0 && index < 60) {
      setSelectedMinute(index);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Select Time</Text>
          
          <View style={styles.timePickerContainer}>
            <View style={styles.listContainer}>
              <Text style={styles.label}>Hour</Text>
              <View style={styles.listWrapper}>
                <FlatList
                  ref={hoursListRef}
                  data={hours}
                  renderItem={renderHourItem}
                  keyExtractor={(item) => `hour-${item}`}
                  showsVerticalScrollIndicator={false}
                  snapToInterval={itemHeight}
                  decelerationRate="fast"
                  onMomentumScrollEnd={handleHourScroll}
                  getItemLayout={getItemLayout}
                  contentContainerStyle={styles.listContent}
                  style={[styles.list, { height: listHeight }]}
                />
                <View style={styles.selectedIndicator} />
              </View>
            </View>

            <View style={styles.separator}>
              <Text style={styles.separatorText}>:</Text>
            </View>

            <View style={styles.listContainer}>
              <Text style={styles.label}>Minute</Text>
              <View style={styles.listWrapper}>
                <FlatList
                  ref={minutesListRef}
                  data={minutes}
                  renderItem={renderMinuteItem}
                  keyExtractor={(item) => `minute-${item}`}
                  showsVerticalScrollIndicator={false}
                  snapToInterval={itemHeight}
                  decelerationRate="fast"
                  onMomentumScrollEnd={handleMinuteScroll}
                  getItemLayout={getItemLayout}
                  contentContainerStyle={styles.listContent}
                  style={[styles.list, { height: listHeight }]}
                />
                <View style={styles.selectedIndicator} />
              </View>
            </View>
          </View>

          <View style={styles.previewContainer}>
            <Text style={styles.previewText}>
              {selectedHour.toString().padStart(2, '0')}:
              {selectedMinute.toString().padStart(2, '0')}
            </Text>
            {selectedDate && (
              <Text style={styles.previewDate}>
                {selectedDate.format('MMM DD, YYYY')}
              </Text>
            )}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.confirmButton,
                isTimeDisabled() && styles.confirmButtonDisabled,
              ]}
              onPress={handleConfirm}
              disabled={isTimeDisabled()}
            >
              <Text
                style={[
                  styles.confirmButtonText,
                  isTimeDisabled() && styles.confirmButtonTextDisabled,
                ]}
              >
                Done
              </Text>
            </TouchableOpacity>
          </View>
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
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  timePickerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  listContainer: {
    flex: 1,
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  listWrapper: {
    position: 'relative',
    width: '100%',
    alignItems: 'center',
  },
  list: {
    width: '100%',
  },
  listContent: {
    paddingVertical: 75, 
  },
  timeItem: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  timeItemText: {
    fontSize: 24,
    color: '#333',
    fontWeight: '500',
  },
  selectedTimeItem: {
    backgroundColor: '#007AFF',
    // borderRadius: 8,
  },
  selectedTimeItemText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  selectedIndicator: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 50,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#007AFF',
    marginTop: -25,
    pointerEvents: 'none',
  },
  separator: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 30,
  },
  separatorText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  previewContainer: {
    alignItems: 'center',
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  previewText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  previewDate: {
    fontSize: 14,
    color: '#666',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  confirmButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    backgroundColor: '#ccc',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  confirmButtonTextDisabled: {
    color: '#999',
  },
});

export default TimePickerModal;
