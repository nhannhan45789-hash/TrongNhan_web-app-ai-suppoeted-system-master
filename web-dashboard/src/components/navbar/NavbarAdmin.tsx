/* eslint-disable */
// Chakra Imports
import {
  Box,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Flex,
  Link,
  Text,
  useColorModeValue
} from '@chakra-ui/react'
import { useState, useEffect } from 'react'
import AdminNavbarLinks from 'components/navbar/NavbarLinksAdmin'
import { isWindowAvailable } from 'utils/navigation'

export default function AdminNavbar (props: {
  secondary: boolean
  message: string | boolean
  brandText: string
  logoText: string
  fixed: boolean
  onOpen: (...args: unknown[]) => void
}) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (isWindowAvailable()) {
      // You now have access to `window`
      window.addEventListener('scroll', changeNavbar)

      return () => {
        window.removeEventListener('scroll', changeNavbar)
      }
    }
  })

  const { secondary, message, brandText } = props

  // Enhanced color scheme with gradients and glassmorphism
  const mainText = useColorModeValue('navy.700', 'white')
  const secondaryText = useColorModeValue('gray.600', 'gray.300')
  const navbarPosition = 'fixed' as const
  
  // Dynamic styles based on scroll state
  const navbarBg = useColorModeValue(
    scrolled 
      ? 'rgba(255, 255, 255, 0.85)' 
      : 'rgba(255, 255, 255, 0.75)',
    scrolled
      ? 'rgba(26, 32, 44, 0.85)'
      : 'rgba(26, 32, 44, 0.75)'
  )
  
  const navbarBackdrop = 'blur(20px) saturate(180%)'
  const navbarShadow = useColorModeValue(
    scrolled
      ? '0 8px 32px 0 rgba(31, 38, 135, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.7)'
      : '0 4px 20px 0 rgba(31, 38, 135, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.5)',
    scrolled
      ? '0 8px 32px 0 rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)'
      : '0 4px 20px 0 rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.08)'
  )
  
  const navbarBorder = useColorModeValue(
    'rgba(255, 255, 255, 0.7)',
    'rgba(255, 255, 255, 0.1)'
  )
  
  const hoverShadow = useColorModeValue(
    '0 12px 40px 0 rgba(31, 38, 135, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.8)',
    '0 12px 40px 0 rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.12)'
  )
  
  const topGradient = useColorModeValue(
    'linear-gradient(90deg, transparent, rgba(120, 119, 198, 0.4), transparent)',
    'linear-gradient(90deg, transparent, rgba(66, 153, 225, 0.4), transparent)'
  )
  
  const breadcrumbHoverColor = useColorModeValue('navy.600', 'gray.200')
  const linkHoverColor = useColorModeValue('navy.600', 'gray.100')
  
  const underlineGradient = useColorModeValue(
    'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(90deg, #4299e1 0%, #9f7aea 100%)'
  )
  
  const secondaryMargin = '0px'
  const paddingX = '20px'
  const gap = '0px'
  
  const changeNavbar = () => {
    if (isWindowAvailable() && window.scrollY > 1) {
      setScrolled(true)
    } else {
      setScrolled(false)
    }
  }

  return (
    <Box
      position={navbarPosition}
      boxShadow={navbarShadow}
      bg={navbarBg}
      borderColor={navbarBorder}
      backdropFilter={navbarBackdrop}
      borderRadius={{ base: '20px', md: '24px', lg: '28px' }}
      borderWidth='1.5px'
      borderStyle='solid'
      transition='all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
      transitionProperty='box-shadow, background-color, transform, border-color'
      alignItems={{ xl: 'center' }}
      display={secondary ? 'block' : 'flex'}
      minH={{ base: '70px', md: '80px', lg: '85px' }}
      justifyContent={{ xl: 'center' }}
      lineHeight='25.6px'
      mx='auto'
      mt={secondaryMargin}
      pb={{ base: '10px', md: '12px' }}
      right={{ base: '12px', md: '30px', lg: '30px', xl: '30px' }}
      px={{
        sm: paddingX,
        md: '20px',
        lg: '24px'
      }}
      ps={{
        xl: '20px'
      }}
      pt={{ base: '10px', md: '12px' }}
      top={{ base: '12px', md: '16px', xl: '18px' }}
      w={{
        base: 'calc(100vw - 6%)',
        md: 'calc(100vw - 8%)',
        lg: 'calc(100vw - 6%)',
        xl: 'calc(100vw - 350px)',
        '2xl': 'calc(100vw - 365px)'
      }}
      zIndex={1000}
      _hover={{
        boxShadow: hoverShadow,
        transform: 'translateY(-2px)',
      }}
      _before={{
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '1px',
        background: topGradient,
        borderRadius: '28px 28px 0 0',
      }}
    >
      <Flex
        w='100%'
        flexDirection={{
          sm: 'column',
          md: 'row'
        }}
        alignItems={{ xl: 'center' }}
        mb={gap}
        position='relative'
        zIndex={1}
      >
        <Box 
          mb={{ sm: '8px', md: '0px' }}
          flex='1'
        >
          <Breadcrumb
            spacing='8px'
            separator={
              <Text 
                color={secondaryText} 
                fontSize='sm'
                opacity={0.5}
              >
                /
              </Text>
            }
            mb='4px'
          >
            <BreadcrumbItem>
              <BreadcrumbLink 
                href='#' 
                color={secondaryText}
                fontSize={{ base: 'xs', md: 'sm' }}
                fontWeight='500'
                transition='all 0.2s'
                _hover={{ 
                  color: breadcrumbHoverColor,
                  transform: 'translateX(2px)'
                }}
              >
                Pages
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbItem>
              <BreadcrumbLink 
                href='#' 
                color={secondaryText}
                fontSize={{ base: 'xs', md: 'sm' }}
                fontWeight='600'
                transition='all 0.2s'
                _hover={{ 
                  color: breadcrumbHoverColor,
                  transform: 'translateX(2px)'
                }}
              >
                {brandText}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </Breadcrumb>
          {/* Here we create navbar brand, based on route name */}
          <Link
            color={mainText}
            href='#'
            bg='inherit'
            borderRadius='inherit'
            fontWeight='800'
            fontSize={{ base: '28px', md: '32px', lg: '36px' }}
            letterSpacing='-0.5px'
            lineHeight='1.2'
            display='inline-block'
            position='relative'
            transition='all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            _hover={{ 
              color: linkHoverColor,
              transform: 'translateX(4px)',
              _before: {
                width: '100%',
              }
            }}
            _before={{
              content: '""',
              position: 'absolute',
              bottom: '-2px',
              left: 0,
              width: '0%',
              height: '3px',
              background: underlineGradient,
              borderRadius: '2px',
              transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
            _active={{
              bg: 'inherit',
              transform: 'translateX(2px)',
              borderColor: 'transparent'
            }}
            _focus={{
              boxShadow: 'none'
            }}
          >
            {brandText}
          </Link>
        </Box>
        <Box 
          ms='auto' 
          w={{ sm: '100%', md: 'unset' }}
          display='flex'
          alignItems='center'
        >
          <AdminNavbarLinks
            secondary={props.secondary}
          />
        </Box>
      </Flex> 
    </Box>
  )
}
