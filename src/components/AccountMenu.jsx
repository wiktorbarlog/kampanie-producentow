import { UserIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ROLES } from '@/config/variant'
import { useAuth } from '@/lib/auth'

/** Ikona konta: imię, rola, Użytkownicy i Wyloguj. Użytkownicy nie zajmują miejsca w głównym pasku. */
export function AccountMenu() {
  const { user, logout } = useAuth()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="icon-lg" className="rounded-full" aria-label={`Konto: ${user.name}`} />}>
        <UserIcon strokeWidth={1.5} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block font-medium text-foreground">{user.name}</span>
            <span className="block text-xs font-normal">{user.email} · {ROLES[user.role].label}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => { window.location.hash = 'uzytkownicy' }}>Użytkownicy</DropdownMenuItem>
        <DropdownMenuItem onClick={logout}>Wyloguj</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
