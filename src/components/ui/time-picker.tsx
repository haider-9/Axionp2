"use client"

import * as React from "react"
import { Clock } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface TimePickerProps {
  time?: string
  onTimeChange?: (time: string) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function TimePicker({
  time = "00:00",
  onTimeChange,
  placeholder = "Pick a time",
  className,
  disabled = false,
}: TimePickerProps) {
  const [selectedTime, setSelectedTime] = React.useState<string>(time)
  const [isOpen, setIsOpen] = React.useState(false)

  React.useEffect(() => {
    setSelectedTime(time)
  }, [time])

  const handleTimeChange = (newTime: string) => {
    setSelectedTime(newTime)
    onTimeChange?.(newTime)
  }

  const handleApply = () => {
    setIsOpen(false)
  }

  const formatDisplayTime = (timeStr: string) => {
    if (!timeStr) return placeholder
    const [hours, minutes] = timeStr.split(":")
    const hour12 = parseInt(hours) % 12 || 12
    const ampm = parseInt(hours) >= 12 ? "PM" : "AM"
    return `${hour12}:${minutes} ${ampm}`
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal",
            !selectedTime && "text-muted-foreground",
            className
          )}
          disabled={disabled}
        >
          <Clock className="mr-2 h-4 w-4" />
          {selectedTime ? formatDisplayTime(selectedTime) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3" align="start">
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Label htmlFor="time-input" className="text-sm font-medium whitespace-nowrap">Time:</Label>
            <Input
              id="time-input"
              type="time"
              value={selectedTime}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="w-full max-w-[120px]"
            />
          </div>
          <Button onClick={handleApply} className="w-full">
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}