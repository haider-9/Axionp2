"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon, Clock } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface DateTimePickerProps {
  date?: Date
  onDateChange?: (date: Date | undefined) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function DateTimePicker({
  date,
  onDateChange,
  placeholder = "Pick a date and time",
  className,
  disabled = false,
}: DateTimePickerProps) {
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(date)
  const [timeValue, setTimeValue] = React.useState<string>(
    date ? format(date, "HH:mm") : "00:00"
  )
  const [isOpen, setIsOpen] = React.useState(false)

  React.useEffect(() => {
    setSelectedDate(date)
    if (date) {
      setTimeValue(format(date, "HH:mm"))
    }
  }, [date])

  const handleDateSelect = (newDate: Date | undefined) => {
    if (!newDate) {
      setSelectedDate(undefined)
      onDateChange?.(undefined)
      return
    }

    const [hours, minutes] = timeValue.split(":").map(Number)
    const updatedDate = new Date(newDate)
    updatedDate.setHours(hours, minutes, 0, 0)
    
    setSelectedDate(updatedDate)
    onDateChange?.(updatedDate)
  }

  const handleTimeChange = (newTime: string) => {
    setTimeValue(newTime)
    
    if (!selectedDate) return
    
    const [hours, minutes] = newTime.split(":").map(Number)
    const updatedDate = new Date(selectedDate)
    updatedDate.setHours(hours, minutes, 0, 0)
    
    setSelectedDate(updatedDate)
    onDateChange?.(updatedDate)
  }

  const handleApply = () => {
    setIsOpen(false)
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal",
            !selectedDate && "text-muted-foreground",
            className
          )}
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {selectedDate ? (
            format(selectedDate, "PPP 'at' HH:mm")
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="p-3 space-y-3">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            initialFocus
            className="rounded-md border-0"
          />
          <div className="flex items-center space-x-2 px-3">
            <Clock className="h-4 w-4 flex-shrink-0" />
            <Label htmlFor="time" className="text-sm font-medium">Time:</Label>
            <Input
              id="time"
              type="time"
              value={timeValue}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="w-full max-w-[120px]"
            />
          </div>
          <div className="px-3">
            <Button onClick={handleApply} className="w-full">
              Apply
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}